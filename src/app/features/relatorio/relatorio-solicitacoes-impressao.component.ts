import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { map, Observable } from 'rxjs';
import { EmissaoRelatorio } from './relatorio-admin.model';
import { RelatorioSolicitacoesTabelaComponent } from './relatorio-solicitacoes-tabela.component';
import { SolicitacaoRelatorioLinha } from './relatorio-solicitacoes.model';
import { RelatorioService } from './relatorio.service';

/** "avaliadas": RF46 do colaborador. "minhas": RF55 do usuario. Vem do "data" da rota. */
export type TipoRelatorioSolicitacoes = 'avaliadas' | 'minhas';

/**
 * Impressao dos relatorios de solicitacoes: busca, mostra e chama a impressao do navegador.
 */
@Component({
  selector: 'app-relatorio-solicitacoes-impressao',
  imports: [DatePipe, RelatorioSolicitacoesTabelaComponent],
  template: `
    <main class="pagina">
      <h1>{{ minhas ? 'Relatório das minhas solicitações' : 'Relatório de solicitações avaliadas' }}</h1>
      @if (erro()) {
        <p class="erro">Não foi possível carregar o relatório.</p>
      } @else if (linhas(); as lista) {
        @if (emissao(); as e) {
          <p class="emissao">Emitido por {{ e.emitidoPor }} em {{ e.emitidoEm | date: 'dd/MM/yyyy HH:mm' }}</p>
        }
        @if (minhas) {
          <app-relatorio-solicitacoes-tabela [linhas]="lista" [mostrarSolicitante]="false"
            [mostrarDataSolicitacao]="true" vazio="Nenhuma solicitação feita." />
        } @else {
          <app-relatorio-solicitacoes-tabela [linhas]="lista" vazio="Nenhuma solicitação avaliada." />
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
export class RelatorioSolicitacoesImpressaoComponent implements OnInit {
  private readonly relatorios = inject(RelatorioService);
  protected readonly minhas =
    (inject(ActivatedRoute).snapshot.data['relatorio'] as TipoRelatorioSolicitacoes) === 'minhas';
  protected readonly linhas = signal<SolicitacaoRelatorioLinha[] | null>(null);
  protected readonly emissao = signal<EmissaoRelatorio | null>(null);
  protected readonly erro = signal(false);

  ngOnInit(): void {
    const busca: Observable<SolicitacaoRelatorioLinha[]> = this.minhas
      ? this.relatorios.solicitacoesDoUsuario().pipe(
          map((r) => {
            this.emissao.set({ emitidoPor: r.emitidoPor, emitidoEm: r.emitidoEm });
            return r.solicitacoes;
          }),
        )
      : this.relatorios.solicitacoesDoColaborador();
    busca.subscribe({
      next: (linhas) => {
        this.linhas.set(linhas);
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
