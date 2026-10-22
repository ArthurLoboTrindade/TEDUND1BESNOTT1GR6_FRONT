import { Component, inject, signal, viewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { ErroResponse } from '../../core/models/erro.model';
import { CampoConfig } from '../../shared/crud/campo-config.model';
import { CrudFormComponent } from '../../shared/crud/crud-form.component';
import { MensagemService } from '../../shared/ui/mensagem.service';
import { SolicitacaoUso } from './solicitacao-uso.model';
import { SolicitacaoUsoService } from './solicitacao-uso.service';

export interface DadosSolicitacaoUsoDialog {
  item?: SolicitacaoUso | null; // preenchido = edicao; vazio = novo pedido
}

// RF47: ponto, data e horario. Ponto inativo aparece desabilitado (RN20).
export const CAMPOS_SOLICITACAO_USO: CampoConfig[] = [
  { nome: 'pontoId', label: 'Ponto de monitoramento', tipo: 'selecao', obrigatorio: true, opcoesDe: { endpoint: '/api/pontos', label: 'sigla' } },
  { nome: 'dataUso', label: 'Data de uso', tipo: 'data', obrigatorio: true },
  { nome: 'horaInicio', label: 'Hora inicial', tipo: 'hora', obrigatorio: true },
  { nome: 'horaFim', label: 'Hora final', tipo: 'hora', obrigatorio: true },
];

/** Erro do back (ex.: data no passado, 422) aparece na mensagem e o dialogo nao fecha. */
@Component({
  selector: 'app-solicitacao-uso-dialog',
  imports: [MatDialogModule, MatButtonModule, CrudFormComponent],
  template: `
    <h2 mat-dialog-title>{{ dados.item ? 'Editar' : 'Nova' }} solicitação de uso</h2>
    <mat-dialog-content>
      <app-crud-form [campos]="campos" [valorInicial]="dados.item ?? null" />
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="false" [disabled]="salvando()">Voltar</button>
      <button mat-flat-button (click)="salvar()" [disabled]="salvando()">Enviar</button>
    </mat-dialog-actions>
  `,
})
export class SolicitacaoUsoDialogComponent {
  protected readonly dados = inject<DadosSolicitacaoUsoDialog>(MAT_DIALOG_DATA);
  private readonly ref = inject<MatDialogRef<SolicitacaoUsoDialogComponent, boolean>>(MatDialogRef);
  private readonly servico = inject(SolicitacaoUsoService);
  private readonly mensagem = inject(MensagemService);

  protected readonly campos = CAMPOS_SOLICITACAO_USO;
  protected readonly formulario = viewChild.required(CrudFormComponent);
  protected readonly salvando = signal(false);

  protected salvar(): void {
    const formulario = this.formulario();
    formulario.form.markAllAsTouched();
    if (formulario.form.invalid) {
      return;
    }
    const corpo = formulario.valorParaEnvio();
    const item = this.dados.item;
    const pedido$ = item ? this.servico.editar(item.id, corpo) : this.servico.criar(corpo);

    this.salvando.set(true);
    this.ref.disableClose = true; // Esc e clique fora nao fecham enquanto salva
    pedido$.subscribe({
      next: () => {
        this.mensagem.sucesso(item ? 'Solicitação atualizada.' : 'Solicitação enviada.');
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