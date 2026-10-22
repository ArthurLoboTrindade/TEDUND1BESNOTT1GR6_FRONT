import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { SolicitacaoInstalacao } from './solicitacao-instalacao.model';
import { nomesEquipamentos, separarEspecies } from './solicitacao-instalacao.service';

export interface DadosConcluirInstalacaoDialog {
  solicitacao: SolicitacaoInstalacao;
}

/**
 * RF44: o colaborador informa as especies/atividades de cada software (o software do ponto exige
 * ao menos uma, RF34). Fecha com uma lista por software, na ordem da solicitacao.
 */
@Component({
  selector: 'app-concluir-instalacao-dialog',
  imports: [FormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>Concluir instalação — {{ s.pontoSigla }}</h2>
    <mat-dialog-content>
      <p>Os itens abaixo serão incorporados ao ponto {{ s.pontoSigla }}.</p>
      <p><strong>Equipamentos:</strong> {{ equipamentos }}</p>
      @for (software of s.softwares; track $index) {
        <mat-form-field appearance="outline" class="campo">
          <mat-label>Espécies ou atividades de {{ software.nome }} (separe por vírgula)</mat-label>
          <input matInput [name]="'especies' + $index" [(ngModel)]="especies[$index]" />
        </mat-form-field>
      } @empty {
        <p>Esta solicitação não tem software: basta confirmar.</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="undefined">Voltar</button>
      <button mat-flat-button class="confirmar" [disabled]="!pronto()" (click)="concluir()">Concluir instalação</button>
    </mat-dialog-actions>
  `,
  styles: `.campo { width: 100%; }`,
})
export class ConcluirInstalacaoDialogComponent {
  protected readonly dados = inject<DadosConcluirInstalacaoDialog>(MAT_DIALOG_DATA);
  private readonly ref = inject<MatDialogRef<ConcluirInstalacaoDialogComponent, string[][]>>(MatDialogRef);

  protected readonly s = this.dados.solicitacao;
  protected readonly equipamentos = nomesEquipamentos(this.s.equipamentos);
  protected especies: string[] = (this.s.softwares ?? []).map(() => '');

  protected pronto(): boolean {
    return this.especies.every((texto) => separarEspecies(texto).length > 0);
  }

  protected concluir(): void {
    this.ref.close(this.especies.map(separarEspecies));
  }
}