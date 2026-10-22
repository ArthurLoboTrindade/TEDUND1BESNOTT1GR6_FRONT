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
import { RelatorioSolicitacoesTabelaComponent } from './relatorio-solicitacoes-tabela.component';
import { SolicitacaoRelatorioLinha } from './relatorio-solicitacoes.model';
import { RelatorioService } from './relatorio.service';

export const ROTA_IMPRESSAO_PONTOS = '/imprimir/relatorios/pontos';
export const ROTA_IMPRESSAO_HIERARQUIA = '/imprimir/relatorios/hierarquia';
export const ROTA_IMPRESSAO_FISCAIS = '/imprimir/relatorios/fiscais';
export const ROTA_IMPRESSAO_SOLICITACOES_AVALIADAS = '/imprimir/relatorios/solicitacoes-avaliadas';

/**
 * Tela "Relatorios" do menu (os tres perfis).
 * COLABORADOR: pontos da UC e solicitacoes avaliadas (RF46, RN17 no back).
 * ADMINISTRADOR: OAG -> UC -> Areas (RF30) e fiscais (RF31), com RN24.
 * PENDENTE: RF55 do usuario (REL-005).
 */
@Component({
  selector: 'app-relatorios',
  imports: [
    RouterLink, MatButtonModule, MatIconModule, RelatorioPontosTabelaComponent, RelatorioHierarquiaComponent,
    RelatorioFiscaisComponent, RelatorioSolicitacoesTabelaComponent,
  ],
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

      <section class="cabecalho">
        <h3>Solicitações avaliadas</h3>
        <a mat-stroked-button class="imprimir-solicitacoes" [routerLink]="rotaSolicitacoes" target="_blank">
          <mat-icon fontSet="material-symbols-outlined">print</mat-icon>
          Imprimir
        </a>
      </section>
      @if (solicitacoes(); as lista) {
        <app-relatorio-solicitacoes-tabela [linhas]="lista" vazio="Nenhuma solicitação avaliada." />
      } @else if (falhouSolicitacoes()) {
        <p class="erro">Não foi possível carregar o relatório.</p>
      } @else {
        <p>Carregando...</p>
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
  protected readonly rotaHierarquia = ROTA_IMPRESSAO_HIERARQUIA;
  protected readonly rotaFiscais = ROTA_IMPRESSAO_FISCAIS;
  protected readonly rotaSolicitacoes = ROTA_IMPRESSAO_SOLICITACOES_AVALIADAS;
  protected readonly pontos = signal<PontoMonitoramento[]>([]);
  protected readonly carregando = signal(false);
  protected readonly hierarquia = signal<RelatorioHierarquico | null>(null);
  protected readonly fiscais = signal<RelatorioFiscais | null>(null);
  protected readonly falhouHierarquia = signal(false);
  protected readonly falhouFiscais = signal(false);
  protected readonly solicitacoes = signal<SolicitacaoRelatorioLinha[] | null>(null);
  protected readonly falhouSolicitacoes = signal(false);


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
      this.relatorios.solicitacoesDoColaborador().subscribe({
        next: (linhas) => this.solicitacoes.set(linhas),
        error: () => this.falhouSolicitacoes.set(true),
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