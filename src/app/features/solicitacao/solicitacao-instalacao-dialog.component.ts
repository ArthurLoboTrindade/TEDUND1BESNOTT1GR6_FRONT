import { Component, inject, signal, viewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { ErroResponse } from '../../core/models/erro.model';
import { CampoConfig } from '../../shared/crud/campo-config.model';
import { CrudFormComponent } from '../../shared/crud/crud-form.component';
import { MensagemService } from '../../shared/ui/mensagem.service';
import { TIPOS_EQUIPAMENTO } from '../ponto/ponto.opcoes';
import { LICENCAS_SOFTWARE, SolicitacaoInstalacao } from './solicitacao-instalacao.model';
import { instalacaoParaEnvio, instalacaoParaTela, SolicitacaoInstalacaoService } from './solicitacao-instalacao.service';

export interface DadosSolicitacaoInstalacaoDialog {
  item?: SolicitacaoInstalacao | null; // preenchido = edicao; vazio = novo pedido
}

// RF52: ponto + equipamentos e/ou software (QA-04). Ponto inativo aparece desabilitado (RN20).
export const CAMPOS_SOLICITACAO_INSTALACAO: CampoConfig[] = [
  { nome: 'pontoId', label: 'Ponto de monitoramento', tipo: 'selecao', obrigatorio: true, opcoesDe: { endpoint: '/api/pontos', label: 'sigla' } },
  { nome: 'equipamentos', label: 'Equipamentos a instalar', tipo: 'selecao-multipla', opcoes: TIPOS_EQUIPAMENTO },
  { nome: 'software.nome', label: 'Software a instalar', tipo: 'texto', maxLength: 120 },
  { nome: 'software.urlDownload', label: 'URL de download (http ou https)', tipo: 'texto', maxLength: 500 },
  { nome: 'software.tipoLicenca', label: 'Tipo de licença', tipo: 'selecao', opcoes: LICENCAS_SOFTWARE },
  { nome: 'software.objetivo', label: 'Objetivo de uso', tipo: 'texto', maxLength: 500 },
];

/** Erro do back (ex.: QA-04 sem nenhum item, URL invalida) aparece na mensagem e o dialogo nao fecha. */
@Component({
  selector: 'app-solicitacao-instalacao-dialog',
  imports: [MatDialogModule, MatButtonModule, CrudFormComponent],
  template: `
    <h2 mat-dialog-title>{{ dados.item ? 'Editar' : 'Nova' }} solicitação de instalação</h2>
    <mat-dialog-content>
      <p class="ajuda">Informe ao menos um equipamento ou um software.</p>
      <app-crud-form [campos]="campos" [valorInicial]="inicial" />
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="false" [disabled]="salvando()">Voltar</button>
      <button mat-flat-button (click)="salvar()" [disabled]="salvando()">Enviar</button>
    </mat-dialog-actions>
  `,
  styles: `.ajuda { margin-top: 0; }`,
})
export class SolicitacaoInstalacaoDialogComponent {
  protected readonly dados = inject<DadosSolicitacaoInstalacaoDialog>(MAT_DIALOG_DATA);
  private readonly ref = inject<MatDialogRef<SolicitacaoInstalacaoDialogComponent, boolean>>(MatDialogRef);
  private readonly servico = inject(SolicitacaoInstalacaoService);
  private readonly mensagem = inject(MensagemService);

  protected readonly campos = CAMPOS_SOLICITACAO_INSTALACAO;
  protected readonly inicial: object | null = this.dados.item ? instalacaoParaTela(this.dados.item) : null;
  protected readonly formulario = viewChild.required(CrudFormComponent);
  protected readonly salvando = signal(false);

  protected salvar(): void {
    const formulario = this.formulario();
    formulario.form.markAllAsTouched();
    if (formulario.form.invalid) {
      return;
    }
    const item = this.dados.item ?? null;
    const corpo = instalacaoParaEnvio(formulario.valorParaEnvio(), item);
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