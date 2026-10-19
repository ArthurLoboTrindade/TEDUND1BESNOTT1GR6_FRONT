import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth/auth.service';
import { PontoMonitoramento } from '../ponto/ponto.model';
import { RelatorioPontosTabelaComponent } from './relatorio-pontos-tabela.component';
import { RelatorioService } from './relatorio.service';

export const ROTA_IMPRESSAO_PONTOS = '/imprimir/relatorios/pontos';

/**
 * Tela "Relatorios" do menu (os tres perfis). Por enquanto so o colaborador tem relatorio (RF46).
 * PENDENTE: RF30 e RF31 (administrador) e RF55 (usuario), nos proximos cards.
 */
@Component({
  selector: 'app-relatorios',
  imports: [RouterLink, MatButtonModule, MatIconModule, RelatorioPontosTabelaComponent],
  template: `
    <h2>Relatórios</h2>
    @if (colaborador) {
      <section class="cabecalho">
        <h3>Pontos de monitoramento</h3>
        <a mat-stroked-button class="imprimir" [routerLink]="rotaImpressao" target="_blank">
          <mat-icon fontSet="material-symbols-outlined">print</mat-icon>
          Imprimir
        </a>
      </section>
      @if (carregando()) {
        <p>Carregando...</p>
      } @else if (pontos().length === 0) {
        <p class="vazio">Nenhum ponto cadastrado.</p>
      } @else {
        <app-relatorio-pontos-tabela [pontos]="pontos()" />
      }
    } @else {
      <p class="sem-relatorio">Nenhum relatório disponível para o seu perfil.</p>
    }
  `,
  styles: `
    .cabecalho { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
  `,
})
export class RelatoriosComponent implements OnInit {
  private readonly relatorios = inject(RelatorioService);
  protected readonly colaborador = inject(AuthService).possuiAlgumPerfil(['COLABORADOR']);
  protected readonly rotaImpressao = ROTA_IMPRESSAO_PONTOS;
  protected readonly pontos = signal<PontoMonitoramento[]>([]);
  protected readonly carregando = signal(false);

  ngOnInit(): void {
    if (!this.colaborador) {
      return;
    }
    this.carregando.set(true);
    // O erro aparece pelo erroInterceptor; a tela so sai do "Carregando".
    this.relatorios.pontosDoColaborador().subscribe({
      next: (pontos) => {
        this.pontos.set(pontos);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false),
    });
  }
}