import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { PontoMonitoramento } from '../ponto/ponto.model';
import { EmissaoRelatorio } from './relatorio-admin.model';
import { RelatorioPontosTabelaComponent } from './relatorio-pontos-tabela.component';
import { RelatorioService } from './relatorio.service';

/**
 * Pagina so para impressao, FORA do shell (sem menu e sem barra). Abre numa aba nova pelo link
 * "Imprimir" da tela de relatorios, busca os dados de novo e chama a impressao do navegador.
 * Os proximos relatorios reaproveitam este modelo.
 */
@Component({
  selector: 'app-relatorio-impressao',
  imports: [DatePipe, RelatorioPontosTabelaComponent],
  template: `
    <main class="pagina">
      <h1>Relatório de pontos de monitoramento</h1>
      @if (erro()) {
        <p class="erro">Não foi possível carregar o relatório.</p>
      } @else if (pontos(); as lista) {
        @if (emissao(); as e) {
          <p class="emissao">Emitido por {{ e.emitidoPor }} em {{ e.emitidoEm | date: 'dd/MM/yyyy HH:mm' }}</p>
        }
        @if (lista.length === 0) {
          <p>Nenhum ponto cadastrado.</p>
        } @else {
          <app-relatorio-pontos-tabela [pontos]="lista" />
        }
        <button type="button" class="nao-imprimir" (click)="imprimir()">Imprimir</button>
      } @else {
        <p>Carregando...</p>
      }
    </main>
  `,
  styles: `
    .pagina { padding: 16px; }
    h1 { font-size: 1.3rem; margin: 0 0 12px; }
    .nao-imprimir { margin-top: 16px; }
    @media print {
      .nao-imprimir { display: none; }
      .pagina { padding: 0; }
    }
  `,
})
export class RelatorioImpressaoComponent implements OnInit {
  private readonly relatorios = inject(RelatorioService);
  protected readonly pontos = signal<PontoMonitoramento[] | null>(null);
  protected readonly emissao = signal<EmissaoRelatorio | null>(null);
  protected readonly erro = signal(false);

  ngOnInit(): void {
    this.relatorios.pontosDoColaborador().subscribe({
      next: (r) => {
        this.emissao.set({ emitidoPor: r.emitidoPor, emitidoEm: r.emitidoEm });
        this.pontos.set(r.pontos);
        // Espera a tabela aparecer na tela antes de abrir a impressao.
        setTimeout(() => this.imprimir());
      },
      error: () => this.erro.set(true),
    });
  }

  protected imprimir(): void {
    window.print();
  }
}