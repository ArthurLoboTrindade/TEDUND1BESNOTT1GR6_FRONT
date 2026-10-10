   import { Component, inject } from '@angular/core';
   import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
   import { MatButtonModule } from '@angular/material/button';

   export interface DadosConfirmacao {
     titulo: string;
     mensagem: string;
     textoConfirmar?: string; // padrao: 'Confirmar'
   }

   @Component({
     selector: 'app-confirmacao-dialog',
     imports: [MatDialogModule, MatButtonModule],
     template: `
       <h2 mat-dialog-title>{{ dados.titulo }}</h2>
       <mat-dialog-content>{{ dados.mensagem }}</mat-dialog-content>
       <mat-dialog-actions align="end">
         <button mat-button [mat-dialog-close]="false">Cancelar</button>
         <button mat-flat-button [mat-dialog-close]="true">
           {{ dados.textoConfirmar ?? 'Confirmar' }}
         </button>
       </mat-dialog-actions>
     `,
   })
   export class ConfirmacaoDialogComponent {
     protected readonly dados = inject<DadosConfirmacao>(MAT_DIALOG_DATA);
   }