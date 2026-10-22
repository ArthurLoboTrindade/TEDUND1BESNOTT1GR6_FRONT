import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RelatorioFiscais, RelatorioHierarquico } from './relatorio-admin.model';
import { RelatorioAdminImpressaoComponent, TipoRelatorioAdmin } from './relatorio-admin-impressao.component';
import { RelatorioService } from './relatorio.service';
import { FISCAIS, HIERARQUIA } from './relatorio-admin.fixtures';

function abrir(
  tipo: TipoRelatorioAdmin,
  hierarquia: Observable<RelatorioHierarquico> = of(HIERARQUIA),
  fiscais: Observable<RelatorioFiscais> = of(FISCAIS),
): HTMLElement {
  TestBed.configureTestingModule({
    imports: [RelatorioAdminImpressaoComponent],
    providers: [
      { provide: ActivatedRoute, useValue: { snapshot: { data: { relatorio: tipo } } } },
      { provide: RelatorioService, useValue: { hierarquia: () => hierarquia, fiscais: () => fiscais } },
    ],
  });
  const fixture = TestBed.createComponent(RelatorioAdminImpressaoComponent);
  fixture.detectChanges();
  return fixture.nativeElement;
}

const esperar = () => new Promise((fim) => setTimeout(fim));

describe('RelatorioAdminImpressaoComponent', () => {
  afterEach(() => vi.restoreAllMocks());

  it('hierarquia: mostra o relatorio com a emissao e imprime uma vez', async () => {
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const tela = abrir('hierarquia');

    expect(tela.querySelector('h1')?.textContent).toContain('órgãos gestores');
    expect(tela.querySelectorAll('tr.area').length).toBe(1);
    expect(tela.querySelector('.emissao')?.textContent).toContain('Administrador do sistema');
    await esperar();
    expect(imprimir).toHaveBeenCalledTimes(1);
  });

  it('fiscais: mostra o relatorio e imprime uma vez', async () => {
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const tela = abrir('fiscais');

    expect(tela.querySelectorAll('tr.fiscal').length).toBe(1);
    await esperar();
    expect(imprimir).toHaveBeenCalledTimes(1);
  });

  it('se a busca falha, mostra a mensagem e nao imprime', async () => {
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const tela = abrir('fiscais', of(HIERARQUIA), throwError(() => new Error('403')));

    await esperar();
    expect(tela.querySelector('.erro')?.textContent).toContain('Não foi possível carregar');
    expect(imprimir).not.toHaveBeenCalled();
  });
});