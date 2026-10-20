import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { CrudService } from '../../shared/crud/crud.service';
import { AuditoriaComponent } from './auditoria.component';
import { AuditoriaService } from './auditoria.service';

const LOG = {
  id: 1,
  dataHora: '2026-10-19T22:44:35',
  usuarioId: 1,
  ip: '172.18.0.1',
  acao: 'LOGIN',
  entidade: null,
  entidadeId: null,
  valorAnterior: null,
  valorNovo: { login: 'admin@scmaf.local' },
};

function abrir(logs: unknown[] = [LOG]) {
  const servico = {
    consultar: vi.fn(() => of({ conteudo: logs, pagina: 0, tamanho: 20, totalElementos: logs.length, totalPaginas: logs.length ? 1 : 0 })),
  };
  TestBed.configureTestingModule({
    imports: [AuditoriaComponent],
    providers: [
      { provide: AuditoriaService, useValue: servico },
      { provide: CrudService, useValue: { opcoes: () => of([{ valor: 1, label: 'Administrador do sistema' }]) } },
    ],
  });
  const fixture = TestBed.createComponent(AuditoriaComponent);
  fixture.detectChanges();
  return { fixture, servico };
}

describe('AuditoriaComponent', () => {
  it('abre listando a primeira pagina, com o nome do usuario e a acao em portugues', () => {
    const { fixture, servico } = abrir();
    expect(servico.consultar).toHaveBeenCalledWith(expect.anything(), 0);
    expect(fixture.nativeElement.querySelectorAll('tr.linha').length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Administrador do sistema');
    expect(fixture.nativeElement.textContent).toContain('Login');
    expect(fixture.nativeElement.textContent).toContain('login: admin@scmaf.local');
  });

  it('sem registros: mostra o aviso', () => {
    const { fixture } = abrir([]);
    expect(fixture.nativeElement.textContent).toContain('Nenhum registro encontrado.');
  });

  it('Limpar: zera os filtros e busca de novo a primeira pagina', () => {
    const { fixture, servico } = abrir();
    fixture.componentInstance['filtro'].acao = 'LOGIN';
    fixture.componentInstance['limpar']();
    const [filtro, pagina] = servico.consultar.mock.calls.at(-1) as unknown as [{ acao: unknown }, number];
    expect(filtro.acao).toBeNull();
    expect(pagina).toBe(0);
  });
});