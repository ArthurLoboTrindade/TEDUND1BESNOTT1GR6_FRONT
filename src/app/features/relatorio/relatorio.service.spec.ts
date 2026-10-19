import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, expect, it } from 'vitest';
import { RelatorioService, URL_RELATORIO_PONTOS } from './relatorio.service';

describe('RelatorioService', () => {
  it('busca os pontos do colaborador com um GET na rota do relatorio', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const http = TestBed.inject(HttpTestingController);
    let recebidos: unknown;

    TestBed.inject(RelatorioService).pontosDoColaborador().subscribe((pontos) => (recebidos = pontos));
    const req = http.expectOne(URL_RELATORIO_PONTOS);
    req.flush([]);

    expect(req.request.method).toBe('GET');
    expect(URL_RELATORIO_PONTOS).toBe('/api/relatorios/colaborador/pontos');
    expect(recebidos).toEqual([]);
    http.verify();
  });
});