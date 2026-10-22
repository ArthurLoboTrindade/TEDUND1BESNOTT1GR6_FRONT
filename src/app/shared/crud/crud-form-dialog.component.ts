   import { Component, inject, signal, viewChild } from '@angular/core';
   import { HttpErrorResponse } from '@angular/common/http';
   import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
   import { MatButtonModule } from '@angular/material/button';
   import { EntidadeBase } from '../../core/models/entidade-base.model';
   import { ErroResponse } from '../../core/models/erro.model';
   import { MensagemService } from '../ui/mensagem.service';
   import { CrudConfig } from './campo-config.model';
   import { CrudFormComponent } from './crud-form.component';
   import { CrudService } from './crud.service';

   export interface DadosFormDialog<T extends EntidadeBase> {
     config: CrudConfig<T>;
     item?: T | null; // preenchido = edicao; vazio = cadastro
   }

   @Component({
     selector: 'app-crud-form-dialog',
     imports: [MatDialogModule, MatButtonModule, CrudFormComponent],
     template: `
       <h2 mat-dialog-title>{{ dados.item ? 'Editar' : 'Novo' }} — {{ dados.config.titulo }}</h2>
       <mat-dialog-content>
         <app-crud-form [campos]="dados.config.campos" [valorInicial]="inicial" />
       </mat-dialog-content>
       <mat-dialog-actions align="end">
         <button mat-button [mat-dialog-close]="false" [disabled]="salvando()">Cancelar</button>
         <button mat-flat-button (click)="salvar()" [disabled]="salvando()">Salvar</button>
       </mat-dialog-actions>
     `,
   })
   export class CrudFormDialogComponent {
     protected readonly dados = inject<DadosFormDialog<EntidadeBase>>(MAT_DIALOG_DATA);
     private readonly ref = inject<MatDialogRef<CrudFormDialogComponent, boolean>>(MatDialogRef);
     private readonly crud = inject(CrudService);
     private readonly mensagem = inject(MensagemService);

     protected readonly formulario = viewChild.required(CrudFormComponent);
     protected readonly salvando = signal(false);

     /** Na edicao, a configuracao pode adaptar o item ao formulario (paraTela). */
     protected readonly inicial: object | null =
       this.dados.item && this.dados.config.paraTela ? this.dados.config.paraTela(this.dados.item) : (this.dados.item ?? null);

     protected salvar(): void {
       const formulario = this.formulario();
       formulario.form.markAllAsTouched();
       if (formulario.form.invalid) {
         return; // usabilidade (RNF04): nem chama o back; o back revalida de qualquer forma
       }

       const { endpoint } = this.dados.config;
       const item = this.dados.item;
       const valor = formulario.valorParaEnvio();
       const corpo = this.dados.config.paraEnvio ? this.dados.config.paraEnvio(valor, item ?? null) : valor;
       const pedido$ = item
         ? this.crud.atualizar(endpoint, item.id, corpo)
         : this.crud.criar(endpoint, corpo);

       this.salvando.set(true);
       this.ref.disableClose = true; // Esc e clique fora nao fecham enquanto salva
       pedido$.subscribe({
         next: () => {
           this.mensagem.sucesso(item ? 'Registro atualizado.' : 'Registro cadastrado.');
           this.ref.close(true);
         },
         error: (erro: HttpErrorResponse) => {
           this.salvando.set(false);
           this.ref.disableClose = false;
           const campos = (erro.error as Partial<ErroResponse> | null)?.campos;
           if (campos?.length) {
             formulario.aplicarErrosDoServidor(campos);
           }
         },
       });
     }
   }