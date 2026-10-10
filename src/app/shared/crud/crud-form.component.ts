   import { Component, input, OnInit } from '@angular/core';
   import {
     AbstractControl,
     FormControl,
     FormGroup,
     ReactiveFormsModule,
     ValidationErrors,
     ValidatorFn,
     Validators,
   } from '@angular/forms';
   import { MatFormFieldModule } from '@angular/material/form-field';
   import { MatInputModule } from '@angular/material/input';
   import { MatSelectModule } from '@angular/material/select';
   import { CampoConfig } from './campo-config.model';
   import { dataParaIso, isoParaData, mascararData, mascararTelefone, somenteDigitos } from './mascaras';
   import { CampoInvalido } from '../../core/models/erro.model';

   type Grupo = FormGroup<Record<string, AbstractControl>>;

   // Validacoes so de usabilidade (RNF04): o back sempre revalida.
   function dataValida(controle: AbstractControl): ValidationErrors | null {
     const valor = controle.value as string;
     return valor && dataParaIso(valor) === null ? { dataInvalida: true } : null;
   }

   function telefoneValido(controle: AbstractControl): ValidationErrors | null {
     const digitos = somenteDigitos((controle.value as string) ?? '');
     return digitos && digitos.length < 10 ? { telefoneInvalido: true } : null;
   }

   function lerCaminho(objeto: unknown, caminho: string): unknown {
     return caminho
       .split('.')
       .reduce<unknown>(
         (atual, parte) => (atual == null ? undefined : (atual as Record<string, unknown>)[parte]),
         objeto,
       );
   }

   function escreverCaminho(destino: Record<string, unknown>, caminho: string, valor: unknown): void {
     const partes = caminho.split('.');
     let atual = destino;
     for (const parte of partes.slice(0, -1)) {
       atual[parte] ??= {};
       atual = atual[parte] as Record<string, unknown>;
     }
     atual[partes[partes.length - 1]] = valor;
   }

   function valorParaTela(campo: CampoConfig, valor: unknown): unknown {
     switch (campo.tipo) {
       case 'data':
         return isoParaData(valor as string | null | undefined);
       case 'telefone':
         return mascararTelefone(String(valor ?? ''));
       case 'selecao-multipla':
         return Array.isArray(valor) ? valor : [];
       case 'numero':
       case 'selecao':
         return valor ?? null;
       default:
         return valor ?? '';
     }
   }

   @Component({
     selector: 'app-crud-form',
     imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule],
     template: `
       <div class="formulario">
         @for (campo of campos(); track campo.nome) {
           <mat-form-field appearance="outline" class="campo">
             <mat-label>{{ campo.label }}</mat-label>
             @switch (campo.tipo) {
               @case ('selecao') {
                 <mat-select [formControl]="controle(campo.nome)">
                   @if (!campo.obrigatorio) {
                     <mat-option [value]="null">—</mat-option>
                   }
                   @for (opcao of campo.opcoes ?? []; track opcao.valor) {
                     <mat-option [value]="opcao.valor">{{ opcao.label }}</mat-option>
                   }
                 </mat-select>
               }
               @case ('selecao-multipla') {
                 <mat-select multiple [formControl]="controle(campo.nome)">
                   @for (opcao of campo.opcoes ?? []; track opcao.valor) {
                     <mat-option [value]="opcao.valor">{{ opcao.label }}</mat-option>
                   }
                 </mat-select>
               }
               @case ('numero') {
                 <input matInput type="number" [formControl]="controle(campo.nome)" />
               }
               @case ('email') {
                 <input matInput type="email" [formControl]="controle(campo.nome)" [attr.maxlength]="campo.maxLength ?? null" />
               }
               @case ('telefone') {
                 <input matInput inputmode="numeric" placeholder="(DD) NNNNN-NNNN" [formControl]="controle(campo.nome)" />
               }
               @case ('data') {
                 <input matInput inputmode="numeric" placeholder="dd/mm/aaaa" [formControl]="controle(campo.nome)" />
               }
               @default {
                 <input matInput [formControl]="controle(campo.nome)" [attr.maxlength]="campo.maxLength ?? null" />
               }
             }
             @if (controle(campo.nome).invalid) {
               <mat-error>{{ mensagemErro(campo) }}</mat-error>
             }
           </mat-form-field>
         }
       </div>
     `,
     styles: `
       .formulario { display: flex; flex-direction: column; gap: 4px; }
       .campo { width: 100%; }
     `,
   })
   export class CrudFormComponent implements OnInit {
     readonly campos = input.required<CampoConfig[]>();
     readonly valorInicial = input<object | null>(null);

     readonly form: Grupo = new FormGroup<Record<string, AbstractControl>>({});

     ngOnInit(): void {
       for (const campo of this.campos()) {
         const partes = campo.nome.split('.');
         let grupo = this.form;
         for (const parte of partes.slice(0, -1)) {
           if (!grupo.get(parte)) {
             grupo.addControl(parte, new FormGroup<Record<string, AbstractControl>>({}));
           }
           grupo = grupo.get(parte) as Grupo;
         }
         grupo.addControl(partes[partes.length - 1], this.criarControle(campo));
       }
     }

     /** Valor pronto para o back: aninhado, data em ISO, texto sem espacos nas pontas, vazio como null. */
     valorParaEnvio(): Record<string, unknown> {
       const resultado: Record<string, unknown> = {};
       for (const campo of this.campos()) {
         let valor = this.controle(campo.nome).value as unknown;
         if (campo.tipo === 'data') {
           valor = dataParaIso(String(valor ?? ''));
         }
         if (typeof valor === 'string') {
           valor = valor.trim();
         }
         if (valor === '') {
           valor = null;
         }
         escreverCaminho(resultado, campo.nome, valor);
       }
       return resultado;
     }

          /** Marca em cada campo o erro devolvido pelo back (ErroResponse.campos). */
     aplicarErrosDoServidor(campos: CampoInvalido[]): void {
       for (const { campo, mensagem } of campos) {
         const controle = this.form.get(campo);
         if (controle) {
           controle.setErrors({ ...(controle.errors ?? {}), servidor: mensagem });
           controle.markAsTouched();
         }
       }
     }

     protected controle(nome: string): FormControl {
       return this.form.get(nome) as FormControl;
     }

     protected mensagemErro(campo: CampoConfig): string {
       const erros = this.controle(campo.nome).errors ?? {};
       if (erros['servidor']) {
         return erros['servidor'];
       }
       if (erros['required']) {
         return 'Campo obrigatório.';
       }
       if (erros['maxlength']) {
         return `Máximo de ${erros['maxlength'].requiredLength} caracteres.`;
       }
       if (erros['email']) {
         return 'E-mail inválido.';
       }
       if (erros['dataInvalida']) {
         return 'Data inválida (dd/mm/aaaa).';
       }
       if (erros['telefoneInvalido']) {
         return 'Telefone incompleto.';
       }
       return 'Valor inválido.';
     }

     private criarControle(campo: CampoConfig): FormControl {
       const validadores: ValidatorFn[] = [];
       if (campo.obrigatorio) {
         validadores.push(Validators.required);
       }
       if (campo.maxLength) {
         validadores.push(Validators.maxLength(campo.maxLength));
       }
       if (campo.tipo === 'email') {
         validadores.push(Validators.email);
       }
       if (campo.tipo === 'data') {
         validadores.push(dataValida);
       }
       if (campo.tipo === 'telefone') {
         validadores.push(telefoneValido);
       }

       const inicial = valorParaTela(campo, lerCaminho(this.valorInicial(), campo.nome));
       const controle = new FormControl<unknown>(inicial, validadores);

       if (campo.tipo === 'telefone' || campo.tipo === 'data') {
         const mascarar = campo.tipo === 'telefone' ? mascararTelefone : mascararData;
         controle.valueChanges.subscribe((valor) => {
           const mascarado = mascarar(String(valor ?? ''));
           if (mascarado !== valor) {
             controle.setValue(mascarado, { emitEvent: false });
           }
         });
       }
       return controle;
     }
   }