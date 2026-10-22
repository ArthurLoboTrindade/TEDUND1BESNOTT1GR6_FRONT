import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, expect, it } from 'vitest';
import { RelatorioService, URL_RELATORIO_PONTOS, URL_RELATORIO_FISCAIS, URL_RELATORIO_HIERARQUIA, URL_RELATORIO_SOLICITACOES_COLABORADOR, URL_RELATORIO_SOLICITACOES_USUARIO } from './relatorio.service';

describe('RelatorioService', () => {
  it('busca os pontos do colaborador com um GET na rota do relatorio', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const http = TestBed.inject(HttpTestingController);
    let recebidos: unknown;

    TestBed.inject(RelatorioService).pontosDoColaborador().subscribe((pontos) => (recebidos = pontos));
    const req = http.expectOne(URL_RELATORIO_PONTOS);
    req.flush({ emitidoPor: 'Colaborador', emitidoEm: '2026-10-22T11:20:00', pontos: [] });

    expect(req.request.method).toBe('GET');
    expect(URL_RELATORIO_PONTOS).toBe('/api/relatorios/colaborador/pontos');
    expect(recebidos).toEqual({ emitidoPor: 'Colaborador', emitidoEm: '2026-10-22T11:20:00', pontos: [] });
    http.verify();
  });
  
  it('RF30: GET na rota da hierarquia do administrador', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const http = TestBed.inject(HttpTestingController);

    TestBed.inject(RelatorioService).hierarquia().subscribe();
    const req = http.expectOne(URL_RELATORIO_HIERARQUIA);
    req.flush({ emitidoPor: 'Admin', emitidoEm: '2026-10-21T18:00:00', orgaos: [] });

    expect(req.request.method).toBe('GET');
    expect(URL_RELATORIO_HIERARQUIA).toBe('/api/relatorios/administrador/hierarquia');
    http.verify();
  });

  it('RF31: GET na rota dos fiscais do administrador', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const http = TestBed.inject(HttpTestingController);

    TestBed.inject(RelatorioService).fiscais().subscribe();
    const req = http.expectOne(URL_RELATORIO_FISCAIS);
    req.flush({ emitidoPor: 'Admin', emitidoEm: '2026-10-21T18:00:00', fiscais: [] });

    expect(req.request.method).toBe('GET');
    expect(URL_RELATORIO_FISCAIS).toBe('/api/relatorios/administrador/fiscais');
    http.verify();
  });

  it('RF46: GET nas solicitacoes avaliadas pelo colaborador', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const http = TestBed.inject(HttpTestingController);

    TestBed.inject(RelatorioService).solicitacoesDoColaborador().subscribe();
    const req = http.expectOne(URL_RELATORIO_SOLICITACOES_COLABORADOR);
    req.flush({ emitidoPor: 'Colaborador', emitidoEm: '2026-10-22T11:20:00', solicitacoes: [] });

    expect(req.request.method).toBe('GET');
    expect(URL_RELATORIO_SOLICITACOES_COLABORADOR).toBe('/api/relatorios/colaborador/solicitacoes');
    http.verify();
  });

  it('RF55: GET nas solicitacoes do usuario logado', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const http = TestBed.inject(HttpTestingController);

    TestBed.inject(RelatorioService).solicitacoesDoUsuario().subscribe();
    const req = http.expectOne(URL_RELATORIO_SOLICITACOES_USUARIO);
    req.flush({ emitidoPor: 'Usuario', emitidoEm: '2026-10-22T11:15:00', solicitacoes: [] });

    expect(req.request.method).toBe('GET');
    expect(URL_RELATORIO_SOLICITACOES_USUARIO).toBe('/api/relatorios/usuario/solicitacoes');
    http.verify();
  });
});
