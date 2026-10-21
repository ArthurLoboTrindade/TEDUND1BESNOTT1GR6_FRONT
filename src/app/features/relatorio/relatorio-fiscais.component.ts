import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RelatorioFiscais, situacao } from './relatorio-admin.model';

/** RF31 + RN24: fiscais e suas UCs. */
@Component({
  selector: 'app-relatorio-fiscais',
  imports: [DatePipe],
  template: `
    @let r = relatorio();
    <p class="emissao">Emitido por {{ r.emitidoPor }} em {{ r.emitidoEm | date: 'dd/MM/yyyy HH:mm' }}</p>
    @if (r.fiscais.length > 0) {
      <table class="relatorio">
        <thead>
          <tr><th>Nome</th><th>Matrícula</th><th>Unidade de conservação</th><th>Situação</th></tr>
        </thead>
        <tbody>
          @for (f of r.fiscais; track f.matricula) {
            <tr class="fiscal">
              <td>{{ f.nome }}</td>
              <td>{{ f.matricula }}</td>
              <td>{{ f.ucSigla }} — {{ f.ucNome }}</td>
              <td>{{ situacao(f.status) }}</td>
            </tr>
          }
        </tbody>
      </table>
    } @else {
      <p class="vazio">Nenhum fiscal cadastrado.</p>
    }
  `,
  styles: `
    .emissao { font-size: 0.85rem; margin: 0 0 12px; }
    .relatorio { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    .relatorio th, .relatorio td { border: 1px solid #c4c7c5; padding: 6px 8px; text-align: left; vertical-align: top; }
    .relatorio thead { display: table-header-group; }
    .relatorio tr { break-inside: avoid; }
  `,
})
export class RelatorioFiscaisComponent {
  readonly relatorio = input.required<RelatorioFiscais>();
  protected readonly situacao = situacao;
}