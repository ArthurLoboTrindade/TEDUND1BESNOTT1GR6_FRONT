      import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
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
   import { CampoConfig, OpcaoCampo, OrigemOpcoes } from './campo-config.model';
   import { CrudService } from './crud.service';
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

   /** "softwares[0].urlDownload" → "software.urlDownload": o formulario mostra o primeiro item de uma lista num grupo no singular. */
   function primeiroDaLista(caminho: string): string {
     return caminho.replace(/^(\w+?)s\[0\]\./, '$1.');
   }

   function valorParaTela(campo: CampoConfig, valor: unknown): unknown {
     switch (campo.tipo) {
       case 'data':
         return isoParaData(valor as string | null | undefined);
       case 'hora':
         return valor ? String(valor).slice(0, 5) : ''; // 08:00:00 do back vira 08:00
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
         @for (campo of camposAtivos(); track campo.nome) {
           <mat-form-field appearance="outline" class="campo">
             <mat-label>{{ campo.label }}</mat-label>
             @switch (campo.tipo) {
               @case ('selecao') {
                 <mat-select [formControl]="controle(campo.nome)">
                   @if (!campo.obrigatorio) {
                     <mat-option [value]="null">—</mat-option>
                   }
                   @for (opcao of opcoesDo(campo); track opcao.valor) {
                     <mat-option [value]="opcao.valor" [disabled]="!!opcao.inativa">{{ opcao.label }}{{ opcao.inativa ? ' (inativa)' : '' }}</mat-option>
                   }
                 </mat-select>
               }
               @case ('selecao-multipla') {
                 <mat-select multiple [formControl]="controle(campo.nome)">
                   @for (opcao of opcoesDo(campo); track opcao.valor) {
                     <mat-option [value]="opcao.valor" [disabled]="!!opcao.inativa">{{ opcao.label }}{{ opcao.inativa ? ' (inativa)' : '' }}</mat-option>
                   }
                 </mat-select>
               }
               @case ('numero') {
                 <input matInput type="number" [formControl]="controle(campo.nome)" />
               }
               @case ('senha') {
                 <input matInput type="password" autocomplete="new-password" [formControl]="controle(campo.nome)" [attr.maxlength]="campo.maxLength ?? null" />
               }
               @case ('email') {
                 <input matInput type="email" [formControl]="controle(campo.nome)" [attr.maxlength]="campo.maxLength ?? null" />
               }
               @case ('telefone') {
                 <input matInput inputmode="numeric" placeholder="(DD) NNNNN-NNNN" [formControl]="controle(campo.nome)" />
               }
               @case ('hora') {
                 <input matInput type="time" [formControl]="controle(campo.nome)" />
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
     /** Campos desta abertura: na edicao some quem e so do cadastro (ex.: senha inicial). */
     protected readonly camposAtivos = computed(() =>
       this.campos().filter((campo) => !(campo.somenteNoCadastro && this.valorInicial() !== null)),
     );

     readonly form: Grupo = new FormGroup<Record<string, AbstractControl>>({});

     private readonly crud = inject(CrudService);
     /** Opcoes buscadas no back, por nome de campo (campos com opcoesDe). */
     protected readonly opcoesCarregadas = signal<Record<string, OpcaoCampo[]>>({});

     ngOnInit(): void {
       for (const campo of this.camposAtivos()) {
         const partes = campo.nome.split('.');
         let grupo = this.form;
         for (const parte of partes.slice(0, -1)) {
           if (!grupo.get(parte)) {
             grupo.addControl(parte, new FormGroup<Record<string, AbstractControl>>({}));
           }
           grupo = grupo.get(parte) as Grupo;
         }
         grupo.addControl(partes[partes.length - 1], this.criarControle(campo));
           if (campo.opcoesDe) {
           this.carregarOpcoes(campo.nome, campo.opcoesDe);
         }
       }
     }

     /** Valor pronto para o back: aninhado, data em ISO, texto sem espacos nas pontas, vazio como null. */
      valorParaEnvio(): Record<string, unknown> {
       const resultado: Record<string, unknown> = {};
       for (const campo of this.camposAtivos()) {
         let valor = this.controle(campo.nome).value as unknown;
         if (campo.tipo === 'data') {
           valor = dataParaIso(String(valor ?? ''));
         }
         if (typeof valor === 'string' && campo.tipo !== 'senha') { // senha vai exatamente como digitada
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
         const controle = this.form.get(campo) ?? this.form.get(primeiroDaLista(campo));
         if (controle) {
           controle.setErrors({ ...(controle.errors ?? {}), servidor: mensagem });
           controle.markAsTouched();
         }
       }
     }

     protected opcoesDo(campo: CampoConfig): OpcaoCampo[] {
      return campo.opcoes ?? this.opcoesCarregadas()[campo.nome] ?? [];
     }

     private carregarOpcoes(nome: string, origem: OrigemOpcoes): void {
       this.crud.opcoes(origem).subscribe({
         next: (opcoes) => this.opcoesCarregadas.update((atual) => ({ ...atual, [nome]: opcoes })),
         error: () => {}, // o erroInterceptor ja mostrou a mensagem; o select fica vazio
       });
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
       if (erros['minlength']) {
         return `Mínimo de ${erros['minlength'].requiredLength} caracteres.`;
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
       if (campo.minLength) {
         validadores.push(Validators.minLength(campo.minLength));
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