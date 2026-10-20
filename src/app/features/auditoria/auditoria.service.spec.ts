import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AuditoriaService, resumirValores } from './auditoria.service';

describe('AuditoriaService', () => {
  let servico: AuditoriaService;
  let backFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servico = TestBed.inject(AuditoriaService);
    backFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backFalso.verify());

  it('consultar: GET com pagina, tamanho e so os filtros preenchidos', () => {
    servico
      .consultar({ inicio: '2026-10-01', fim: null, usuarioId: 3, entidade: '   ', acao: 'LOGIN' }, 1)
      .subscribe();
    const req = backFalso.expectOne((r) => r.url === '/api/auditoria');
    const params = req.request.params;
    expect(req.request.method).toBe('GET');
    expect(params.get('page')).toBe('1');
    expect(params.get('size')).toBe('20');
    expect(params.get('inicio')).toBe('2026-10-01');
    expect(params.get('usuarioId')).toBe('3');
    expect(params.get('acao')).toBe('LOGIN');
    expect(params.has('fim')).toBe(false);
    expect(params.has('entidade')).toBe(false);
    req.flush({ conteudo: [], pagina: 1, tamanho: 20, totalElementos: 0, totalPaginas: 0 });
  });
});

describe('resumirValores', () => {
  it('sem valores mostra um traco', () => {
    expect(resumirValores(null)).toBe('—');
  });

  it('mostra campo: valor separados por ponto e virgula', () => {
    expect(resumirValores({ status: 'INATIVO', sigla: 'TR-05', motivo: null })).toBe('status: INATIVO; sigla: TR-05; motivo: —');
  });
});