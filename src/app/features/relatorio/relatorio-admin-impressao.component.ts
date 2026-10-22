import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RelatorioFiscais, RelatorioHierarquico } from './relatorio-admin.model';
import { RelatorioFiscaisComponent } from './relatorio-fiscais.component';
import { RelatorioHierarquiaComponent } from './relatorio-hierarquia.component';
import { RelatorioService } from './relatorio.service';

export type TipoRelatorioAdmin = 'hierarquia' | 'fiscais';

const TITULOS: Record<TipoRelatorioAdmin, string> = {
  hierarquia: 'Relatório de órgãos gestores, unidades de conservação e áreas de manejo',
  fiscais: 'Relatório de fiscais e suas unidades de conservação',
};

/**
 * Impressao dos relatorios do administrador (RF30, RF31):
 * busca os dados, mostra e chama a impressao do navegador. O tipo vem do "data" da rota.
 */
@Component({
  selector: 'app-relatorio-admin-impressao',
  imports: [RelatorioHierarquiaComponent, RelatorioFiscaisComponent],
  template: `
    <main class="pagina">
      <h1>{{ titulo }}</h1>
      @if (erro()) {
        <p class="erro">Não foi possível carregar o relatório.</p>
      } @else if (hierarquia(); as r) {
        <app-relatorio-hierarquia [relatorio]="r" />
        <button type="button" class="nao-imprimir" (click)="imprimir()">Imprimir</button>
      } @else if (fiscais(); as r) {
        <app-relatorio-fiscais [relatorio]="r" />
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
export class RelatorioAdminImpressaoComponent implements OnInit {
  private readonly relatorios = inject(RelatorioService);
  private readonly tipo = inject(ActivatedRoute).snapshot.data['relatorio'] as TipoRelatorioAdmin;

  protected readonly titulo = TITULOS[this.tipo];
  protected readonly hierarquia = signal<RelatorioHierarquico | null>(null);
  protected readonly fiscais = signal<RelatorioFiscais | null>(null);
  protected readonly erro = signal(false);

  ngOnInit(): void {
    const falhou = () => this.erro.set(true);
    if (this.tipo === 'hierarquia') {
      this.relatorios.hierarquia().subscribe({ next: (r) => this.mostrar(() => this.hierarquia.set(r)), error: falhou });
    } else {
      this.relatorios.fiscais().subscribe({ next: (r) => this.mostrar(() => this.fiscais.set(r)), error: falhou });
    }
  }

  private mostrar(definir: () => void): void {
    definir();
    setTimeout(() => this.imprimir());
  }

  protected imprimir(): void {
    window.print();
  }
}