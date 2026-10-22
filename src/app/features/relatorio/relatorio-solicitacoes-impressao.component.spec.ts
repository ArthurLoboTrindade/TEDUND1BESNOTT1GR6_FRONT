import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ActivatedRoute } from '@angular/router';
import { RelatorioSolicitacoesImpressaoComponent, TipoRelatorioSolicitacoes } from './relatorio-solicitacoes-impressao.component';
import { RELATORIO_AVALIADAS, RELATORIO_MINHAS } from './relatorio-solicitacoes.fixtures';
import { RelatorioSolicitacoes } from './relatorio-solicitacoes.model';
import { RelatorioService } from './relatorio.service';

function abrir(resposta: Observable<RelatorioSolicitacoes>, relatorio: TipoRelatorioSolicitacoes = 'avaliadas'): HTMLElement {
  TestBed.configureTestingModule({
    imports: [RelatorioSolicitacoesImpressaoComponent],
    providers: [
      { provide: ActivatedRoute, useValue: { snapshot: { data: { relatorio } } } },
      {
        provide: RelatorioService,
        useValue: {
          solicitacoesDoColaborador: () => (relatorio === 'avaliadas' ? resposta : throwError(() => new Error('rota errada'))),
          solicitacoesDoUsuario: () => (relatorio === 'minhas' ? resposta : throwError(() => new Error('rota errada'))),
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(RelatorioSolicitacoesImpressaoComponent);
  fixture.detectChanges();
  return fixture.nativeElement;
}

const esperar = () => new Promise((fim) => setTimeout(fim));

describe('RelatorioSolicitacoesImpressaoComponent', () => {
  afterEach(() => vi.restoreAllMocks());

  it('mostra as solicitacoes e imprime uma vez', async () => {
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const tela = abrir(of(RELATORIO_AVALIADAS));

    expect(tela.querySelectorAll('tr.solicitacao').length).toBe(3);
    expect(tela.querySelector('.emissao')?.textContent).toContain('Emitido por Colaborador de teste em 22/10/2026 11:20');
    await esperar();
    expect(imprimir).toHaveBeenCalledTimes(1);
  });

  it('se a busca falha, mostra a mensagem e nao imprime', async () => {
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const tela = abrir(throwError(() => new Error('403')));

    await esperar();
    expect(tela.querySelector('.erro')?.textContent).toContain('Não foi possível carregar');
    expect(imprimir).not.toHaveBeenCalled();
  });

  it('RF55: "minhas" busca as do usuario, sem a coluna do solicitante', async () => {
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const tela = abrir(of(RELATORIO_MINHAS), 'minhas');

    expect(tela.querySelector('h1')?.textContent).toContain('minhas solicitações');
    expect(tela.querySelector('.emissao')?.textContent).toContain('Emitido por Usuario de teste em 22/10/2026 11:15');
    expect(tela.querySelectorAll('tr.solicitacao').length).toBe(2);
    expect(tela.querySelector('thead')?.textContent).not.toContain('Solicitante');
    expect(tela.querySelector('thead')?.textContent).toContain('Solicitada em');
    await esperar();
    expect(imprimir).toHaveBeenCalledTimes(1);
  });
});
