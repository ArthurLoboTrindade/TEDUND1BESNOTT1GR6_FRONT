import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export interface DadosReprovarDialog {
  resumo: string;
}

/** RN14: reprovar exige justificativa. Fecha devolvendo o texto (ou undefined se voltar). */
@Component({
  selector: 'app-reprovar-dialog',
  imports: [FormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>Reprovar solicitação</h2>
    <mat-dialog-content>
      <p>{{ dados.resumo }}</p>
      <mat-form-field appearance="outline" class="campo">
        <mat-label>Justificativa (obrigatória)</mat-label>
        <textarea matInput rows="3" maxlength="500" name="justificativa" [(ngModel)]="justificativa"></textarea>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="undefined">Voltar</button>
      <button mat-flat-button class="confirmar" [disabled]="!justificativa.trim()" [mat-dialog-close]="justificativa.trim()">
        Reprovar
      </button>
    </mat-dialog-actions>
  `,
  styles: `.campo { width: 100%; }`,
})
export class ReprovarDialogComponent {
  protected readonly dados = inject<DadosReprovarDialog>(MAT_DIALOG_DATA);
  protected justificativa = '';
}