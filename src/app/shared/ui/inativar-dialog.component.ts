   import { Component, inject, signal } from '@angular/core';
   import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
   import { MatButtonModule } from '@angular/material/button';
   import { MatFormFieldModule } from '@angular/material/form-field';
   import { MatInputModule } from '@angular/material/input';
   import { MatSelectModule } from '@angular/material/select';
   import { OpcaoCampo } from '../crud/campo-config.model';
   import { DadosInativacao } from '../crud/crud.service';

   export interface DadosInativarDialog {
     titulo: string;
     motivos: OpcaoCampo[];
     pedirDescricao?: boolean; // RF23 (fiscal): true; RF36 (ponto): false
   }

   @Component({
     selector: 'app-inativar-dialog',
     imports: [MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
     template: `
       <h2 mat-dialog-title>{{ dados.titulo }}</h2>
       <mat-dialog-content>
         <mat-form-field appearance="outline" class="campo">
           <mat-label>Motivo</mat-label>
           <mat-select [value]="motivo()" (selectionChange)="motivo.set($event.value)">
             @for (opcao of dados.motivos; track opcao.valor) {
               <mat-option [value]="opcao.valor">{{ opcao.label }}</mat-option>
             }
           </mat-select>
         </mat-form-field>
         @if (dados.pedirDescricao) {
           <mat-form-field appearance="outline" class="campo">
             <mat-label>Descrição</mat-label>
             <textarea
               matInput
               rows="3"
               [value]="descricao()"
               (input)="descricao.set($any($event.target).value)"
             ></textarea>
           </mat-form-field>
         }
       </mat-dialog-content>
       <mat-dialog-actions align="end">
         <button mat-button [mat-dialog-close]="undefined">Cancelar</button>
         <button mat-flat-button [disabled]="!motivo()" (click)="confirmar()">Inativar</button>
       </mat-dialog-actions>
     `,
     styles: `.campo { width: 100%; }`,
   })
   export class InativarDialogComponent {
     protected readonly dados = inject<DadosInativarDialog>(MAT_DIALOG_DATA);
     private readonly ref = inject<MatDialogRef<InativarDialogComponent, DadosInativacao>>(MatDialogRef);

     protected readonly motivo = signal<string | number | null>(null);
     protected readonly descricao = signal('');

     protected confirmar(): void {
       const motivo = this.motivo();
       if (motivo === null) {
         return;
       }
       const descricao = this.descricao().trim();
       this.ref.close(descricao ? { motivo: String(motivo), descricao } : { motivo: String(motivo) });
     }
   }