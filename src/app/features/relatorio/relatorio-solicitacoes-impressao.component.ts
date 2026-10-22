import { Component, inject, OnInit, signal } from '@angular/core';
import { RelatorioSolicitacoesTabelaComponent } from './relatorio-solicitacoes-tabela.component';
import { SolicitacaoRelatorioLinha } from './relatorio-solicitacoes.model';
import { RelatorioService } from './relatorio.service';

/**
 * Impressao das solicitacoes avaliadas pelo colaborador: busca, mostra e chama a impressao do navegador.
 */
@Component({
  selector: 'app-relatorio-solicitacoes-impressao',
  imports: [RelatorioSolicitacoesTabelaComponent],
  template: `
    <main class="pagina">
      <h1>Relatório de solicitações avaliadas</h1>
      @if (erro()) {
        <p class="erro">Não foi possível carregar o relatório.</p>
      } @else if (linhas(); as lista) {
        <app-relatorio-solicitacoes-tabela [linhas]="lista" vazio="Nenhuma solicitação avaliada." />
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
  protected readonly linhas = signal<SolicitacaoRelatorioLinha[] | null>(null);
  protected readonly erro = signal(false);

  ngOnInit(): void {
    this.relatorios.solicitacoesDoColaborador().subscribe({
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
