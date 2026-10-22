import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RelatorioSolicitacoesImpressaoComponent } from './relatorio-solicitacoes-impressao.component';
import { SOLICITACOES_AVALIADAS } from './relatorio-solicitacoes.fixtures';
import { SolicitacaoRelatorioLinha } from './relatorio-solicitacoes.model';
import { RelatorioService } from './relatorio.service';

function abrir(resposta: Observable<SolicitacaoRelatorioLinha[]>): HTMLElement {
  TestBed.configureTestingModule({
    imports: [RelatorioSolicitacoesImpressaoComponent],
    providers: [{ provide: RelatorioService, useValue: { solicitacoesDoColaborador: () => resposta } }],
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
    const tela = abrir(of(SOLICITACOES_AVALIADAS));

    expect(tela.querySelectorAll('tr.solicitacao').length).toBe(3);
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
});
