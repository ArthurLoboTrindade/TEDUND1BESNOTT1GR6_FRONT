import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CoordenadoriaService, corpoDaCoordenadoria } from './coordenadoria.service';

describe('CoordenadoriaService', () => {
  let servico: CoordenadoriaService;
  let backFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servico = TestBed.inject(CoordenadoriaService);
    backFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backFalso.verify());

  it('listar: GET dentro do OAG', () => {
    servico.listar(7).subscribe();
    const req = backFalso.expectOne('/api/orgaos-gestores/7/coordenadorias');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('criar: POST dentro do OAG com o corpo', () => {
    servico.criar(7, { nome: 'Fiscalizacao', nomeado: null }).subscribe();
    const req = backFalso.expectOne('/api/orgaos-gestores/7/coordenadorias');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ nome: 'Fiscalizacao', nomeado: null });
    req.flush({});
  });

  it('atualizar e remover: PUT e DELETE com o id da coordenadoria', () => {
    servico.atualizar(7, 3, { nome: 'Novo nome' }).subscribe();
    servico.remover(7, 3).subscribe();
    const pedidos = backFalso.match('/api/orgaos-gestores/7/coordenadorias/3');
    expect(pedidos.map((p) => p.request.method)).toEqual(['PUT', 'DELETE']);
    pedidos.forEach((p) => p.flush(null));
  });
});

describe('corpoDaCoordenadoria', () => {
  it('nomeado todo em branco vai como null', () => {
    const corpo = corpoDaCoordenadoria({ nome: 'Fiscalizacao', nomeado: { nome: null, cargo: null, email: null, telefone: null } });
    expect(corpo).toEqual({ nome: 'Fiscalizacao', nomeado: null });
  });

  it('nomeado com algum dado vai inteiro', () => {
    const nomeado = { nome: 'Ana', cargo: null, email: null, telefone: null };
    expect(corpoDaCoordenadoria({ nome: 'Fiscalizacao', nomeado })).toEqual({ nome: 'Fiscalizacao', nomeado });
  });
});