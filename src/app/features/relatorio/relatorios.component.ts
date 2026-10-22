import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth/auth.service';
import { PontoMonitoramento } from '../ponto/ponto.model';
import { RelatorioFiscais, RelatorioHierarquico } from './relatorio-admin.model';
import { RelatorioFiscaisComponent } from './relatorio-fiscais.component';
import { RelatorioHierarquiaComponent } from './relatorio-hierarquia.component';
import { RelatorioPontosTabelaComponent } from './relatorio-pontos-tabela.component';
import { RelatorioService } from './relatorio.service';

export const ROTA_IMPRESSAO_PONTOS = '/imprimir/relatorios/pontos';
export const ROTA_IMPRESSAO_HIERARQUIA = '/imprimir/relatorios/hierarquia';
export const ROTA_IMPRESSAO_FISCAIS = '/imprimir/relatorios/fiscais';
/**
 * Tela "Relatorios" do menu (os tres perfis). Por enquanto so o colaborador tem relatorio (RF46).
 * PENDENTE: RF30 e RF31 (administrador) e RF55 (usuario), nos proximos cards.
 */
@Component({
  selector: 'app-relatorios',
  imports: [RouterLink, MatButtonModule, MatIconModule, RelatorioPontosTabelaComponent, RelatorioHierarquiaComponent, RelatorioFiscaisComponent],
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
    } 
    @if (administrador) {
      <section class="cabecalho">
        <h3>Órgãos gestores, unidades de conservação e áreas de manejo</h3>
        <a mat-stroked-button class="imprimir-hierarquia" [routerLink]="rotaHierarquia" target="_blank">
          <mat-icon fontSet="material-symbols-outlined">print</mat-icon>
          Imprimir
        </a>
      </section>
      @if (hierarquia(); as r) {
        <app-relatorio-hierarquia [relatorio]="r" />
      } @else if (falhouHierarquia()) {
        <p class="erro">Não foi possível carregar o relatório.</p>
      } @else {
        <p>Carregando...</p>
      }

      <section class="cabecalho">
        <h3>Fiscais e suas unidades de conservação</h3>
        <a mat-stroked-button class="imprimir-fiscais" [routerLink]="rotaFiscais" target="_blank">
          <mat-icon fontSet="material-symbols-outlined">print</mat-icon>
          Imprimir
        </a>
      </section>
      @if (fiscais(); as r) {
        <app-relatorio-fiscais [relatorio]="r" />
      } @else if (falhouFiscais()) {
        <p class="erro">Não foi possível carregar o relatório.</p>
      } @else {
        <p>Carregando...</p>
      }
    }
    @if (!colaborador && !administrador) {
      <p class="sem-relatorio">Nenhum relatório disponível para o seu perfil.</p>
    }
  `,
  styles: `
    .cabecalho { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 16px; }
  `,
})
export class RelatoriosComponent implements OnInit {
  private readonly relatorios = inject(RelatorioService);
  private readonly auth = inject(AuthService);
  protected readonly colaborador = this.auth.possuiAlgumPerfil(['COLABORADOR']);
  protected readonly administrador = this.auth.possuiAlgumPerfil(['ADMINISTRADOR']);
  protected readonly rotaImpressao = ROTA_IMPRESSAO_PONTOS;
  protected readonly rotaHierarquia = ROTA_IMPRESSAO_HIERARQUIA
  protected readonly rotaFiscais = ROTA_IMPRESSAO_FISCAIS
  protected readonly pontos = signal<PontoMonitoramento[]>([]);
  protected readonly carregando = signal(false);
  protected readonly hierarquia = signal<RelatorioHierarquico | null>(null);
  protected readonly fiscais = signal<RelatorioFiscais | null>(null);
  protected readonly falhouHierarquia = signal(false);
  protected readonly falhouFiscais = signal(false);


  ngOnInit(): void {
    // O erro aparece pelo erroInterceptor; a tela so sai do "Carregando".    
    if (this.colaborador) {
        this.carregando.set(true);
        this.relatorios.pontosDoColaborador().subscribe({
          next: (pontos) => {
          this.pontos.set(pontos);
            this.carregando.set(false);
          },
        error: () => this.carregando.set(false),
      });
    }
    if (this.administrador) {
      this.relatorios.hierarquia().subscribe({
        next: (r) => this.hierarquia.set(r),
        error: () => this.falhouHierarquia.set(true),
      });
      this.relatorios.fiscais().subscribe({
        next: (r) => this.fiscais.set(r),
        error: () => this.falhouFiscais.set(true),
      });
    }
  }
}