import { Component, input } from '@angular/core';
import { PontoMonitoramento } from '../ponto/ponto.model';

const TIPOS: Record<string, string> = {
  TRILHA_PESQUISA: 'Trilha de pesquisa',
  TORRE_OBSERVACAO: 'Torre de observação',
  VIVEIRO_FLORESTAL: 'Viveiro florestal',
  POSTO_FISCALIZACAO: 'Posto de fiscalização',
};

const MOTIVOS: Record<string, string> = {
  MANUTENCAO: 'Manutenção',
  AREA_EMBARGADA: 'Área embargada',
  RECUPERACAO_AMBIENTAL: 'Recuperação ambiental',
  OUTRO: 'Outro',
};

/**
 * Tabela do relatorio de pontos (RF46). HTML simples, sem mat-table, para sair bem na impressao.
 * Usada pela tela de relatorios e pela pagina de impressao.
 */
@Component({
  selector: 'app-relatorio-pontos-tabela',
  template: `
    <table class="relatorio">
      <thead>
        <tr>
          <th>Sigla</th>
          <th>Nome e tipo</th>
          <th>Capacidade</th>
          <th>Coordenadas</th>
          <th>Situação</th>
          <th>Equipamentos</th>
          <th>Softwares</th>
        </tr>
      </thead>
      <tbody>
        @for (ponto of pontos(); track ponto.id) {
          <tr class="ponto">
            <td>{{ ponto.sigla }}</td>
            <td>
              <strong>{{ ponto.nome }}</strong><br />
              {{ tipo(ponto.tipo) }}
              @if (ponto.descricao) {
                <br /><small>{{ ponto.descricao }}</small>
              }
            </td>
            <td>{{ ponto.capacidade.valor }} {{ ponto.capacidade.unidade === 'PESSOAS' ? 'pessoas' : 'hectares' }}</td>
            <td>{{ ponto.coordenadas.latitude }}, {{ ponto.coordenadas.longitude }}</td>
            <td>
              {{ ponto.status === 'ATIVO' ? 'Ativo' : 'Inativo' }}
              @if (ponto.motivoInativacao) {
                ({{ motivo(ponto.motivoInativacao) }})
              }
              <br />{{ ponto.disponibilidade === 'DISPONIVEL' ? 'Disponível' : 'Indisponível' }}
            </td>
            <td>
              @for (equipamento of ponto.equipamentos; track $index) {
                <div>
                  {{ equipamento.tipo }}
                  @if (equipamento.descricao) {
                    <span>: {{ equipamento.descricao }}</span>
                  }
                </div>
              } @empty {
                —
              }
            </td>
            <td>
              @for (software of ponto.softwares; track $index) {
                <div class="software">
                  <strong>{{ software.nome }}</strong> ({{ software.tipoLicenca === 'SOFTWARE_LIVRE' ? 'livre' : 'proprietário' }})<br />
                  <small>{{ software.urlDownload }}</small><br />
                  Espécies/atividades: {{ software.especiesAtividades.join(', ') }}
                </div>
              } @empty {
                —
              }
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
  styles: `
    .relatorio { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    .relatorio th, .relatorio td { border: 1px solid #c4c7c5; padding: 6px 8px; text-align: left; vertical-align: top; }
    .relatorio thead { display: table-header-group; }
    .relatorio tr { break-inside: avoid; }
    .software + .software { margin-top: 6px; }
  `,
})
export class RelatorioPontosTabelaComponent {
  readonly pontos = input.required<PontoMonitoramento[]>();

  protected tipo(valor: string): string {
    return TIPOS[valor] ?? valor;
  }

  protected motivo(valor: string): string {
    return MOTIVOS[valor] ?? valor;
  }
}