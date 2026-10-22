import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import {
  resultadoSolicitacao,
  resumoSolicitacao,
  SolicitacaoRelatorioLinha,
  tipoSolicitacao,
} from './relatorio-solicitacoes.model';

/**
 * Tabela das solicitacoes nos relatorios 
 */
@Component({
  selector: 'app-relatorio-solicitacoes-tabela',
  imports: [DatePipe],
  template: `
    @if (linhas().length > 0) {
      <table class="relatorio">
        <thead>
          <tr>
            <th>Tipo</th>
            <th>Ponto</th>
            @if (mostrarSolicitante()) {
              <th>Solicitante</th>
            }
            <th>Pedido</th>
            @if (mostrarDataSolicitacao()) {
              <th>Solicitada em</th>
            }
            <th>Resultado</th>
            <th>Justificativa</th>
            <th>Avaliada em</th>
          </tr>
        </thead>
        <tbody>
          @for (s of linhas(); track s.id) {
            <tr class="solicitacao">
              <td>{{ tipo(s) }}</td>
              <td>{{ s.pontoSigla }}</td>
              @if (mostrarSolicitante()) {
                <td>{{ s.solicitanteNome }}</td>
              }
              <td>{{ resumo(s) }}</td>
              @if (mostrarDataSolicitacao()) {
                <td>{{ s.dataSolicitacao | date: 'dd/MM/yyyy HH:mm' }}</td>
              }
              <td>{{ resultado(s) }}</td>
              <td>{{ s.justificativa ?? '—' }}</td>
              <td>{{ s.dataAvaliacao ? (s.dataAvaliacao | date: 'dd/MM/yyyy HH:mm') : '—' }}</td>
            </tr>
          }
        </tbody>
      </table>
    } @else {
      <p class="vazio">{{ vazio() }}</p>
    }
  `,
  styles: `
    .relatorio { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    .relatorio th, .relatorio td { border: 1px solid #c4c7c5; padding: 6px 8px; text-align: left; vertical-align: top; }
    .relatorio thead { display: table-header-group; }
    .relatorio tr { break-inside: avoid; }
  `,
})
export class RelatorioSolicitacoesTabelaComponent {
  readonly linhas = input.required<SolicitacaoRelatorioLinha[]>();
  readonly mostrarSolicitante = input(true);
  readonly mostrarDataSolicitacao = input(false);
  readonly vazio = input('Nenhuma solicitação.');
  protected readonly tipo = tipoSolicitacao;
  protected readonly resumo = resumoSolicitacao;
  protected readonly resultado = resultadoSolicitacao;
}
