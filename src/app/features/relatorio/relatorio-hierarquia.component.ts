import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RelatorioHierarquico, situacao } from './relatorio-admin.model';

/** RF30 + RN24: OAG -> UC -> Areas. */
@Component({
  selector: 'app-relatorio-hierarquia',
  imports: [DatePipe],
  template: `
    @let r = relatorio();
    <p class="emissao">Emitido por {{ r.emitidoPor }} em {{ r.emitidoEm | date: 'dd/MM/yyyy HH:mm' }}</p>
    @for (oag of r.orgaos; track oag.sigla) {
      <section class="orgao">
        <h4>{{ oag.sigla }} — {{ oag.nome }} <span class="situacao">({{ situacao(oag.status) }})</span></h4>
        @for (uc of oag.unidades; track uc.sigla) {
          <div class="uc">
            <h5>{{ uc.sigla }} — {{ uc.nome }} <span class="situacao">({{ situacao(uc.status) }})</span></h5>
            @if (uc.areas.length > 0) {
              <table class="relatorio">
                <thead>
                  <tr><th>Sigla</th><th>Descrição</th><th>Responsável técnico</th><th>Tipos de manejo</th><th>Situação</th></tr>
                </thead>
                <tbody>
                  @for (area of uc.areas; track area.sigla) {
                    <tr class="area">
                      <td>{{ area.sigla }}</td>
                      <td>{{ area.descricao ?? '—' }}</td>
                      <td>{{ area.responsavelTecnico ?? '—' }}</td>
                      <td>{{ area.tiposManejo.join(', ') }}</td>
                      <td>{{ situacao(area.status) }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            } @else {
              <p class="sem-itens">Nenhuma área de manejo.</p>
            }
          </div>
        } @empty {
          <p class="sem-itens">Nenhuma unidade de conservação.</p>
        }
      </section>
    } @empty {
      <p class="vazio">Nenhum órgão gestor cadastrado.</p>
    }
  `,
  styles: `
    .emissao { font-size: 0.85rem; margin: 0 0 12px; }
    .orgao { margin-bottom: 16px; break-inside: avoid-page; }
    .orgao h4 { margin: 12px 0 6px; }
    .uc { margin-left: 16px; }
    .uc h5 { margin: 8px 0 4px; font-size: 0.95rem; }
    .situacao { font-weight: normal; }
    .sem-itens { margin: 4px 0 8px; font-style: italic; }
    .relatorio { width: 100%; border-collapse: collapse; font-size: 0.9rem; margin-bottom: 8px; }
    .relatorio th, .relatorio td { border: 1px solid #c4c7c5; padding: 6px 8px; text-align: left; vertical-align: top; }
    .relatorio thead { display: table-header-group; }
    .relatorio tr { break-inside: avoid; }
  `,
})
export class RelatorioHierarquiaComponent {
  readonly relatorio = input.required<RelatorioHierarquico>();
  protected readonly situacao = situacao;
}