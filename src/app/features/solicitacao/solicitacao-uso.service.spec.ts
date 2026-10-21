import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { dataBr, faixaHorario, SolicitacaoUsoService } from './solicitacao-uso.service';

describe('SolicitacaoUsoService', () => {
  let servico: SolicitacaoUsoService;
  let backFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servico = TestBed.inject(SolicitacaoUsoService);
    backFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backFalso.verify());

  it('listar: GET nas solicitacoes do usuario', () => {
    servico.listar().subscribe();
    const req = backFalso.expectOne('/api/solicitacoes-uso');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('criar: POST com o corpo do formulario', () => {
    const dados = { pontoId: 1, dataUso: '2026-10-21', horaInicio: '08:00', horaFim: '10:00' };
    servico.criar(dados).subscribe();
    const req = backFalso.expectOne('/api/solicitacoes-uso');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dados);
    req.flush({});
  });

  it('editar: PUT no id', () => {
    servico.editar(4, {}).subscribe();
    const req = backFalso.expectOne('/api/solicitacoes-uso/4');
    expect(req.request.method).toBe('PUT');
    req.flush({});
  });

  it('cancelar: PATCH em /{id}/cancelar', () => {
    servico.cancelar(4).subscribe();
    const req = backFalso.expectOne('/api/solicitacoes-uso/4/cancelar');
    expect(req.request.method).toBe('PATCH');
    req.flush(null);
  });

  it('confirmarLiberacao: PATCH em /{id}/confirmar-liberacao (RF51)', () => {
    servico.confirmarLiberacao(4).subscribe();
    const req = backFalso.expectOne('/api/solicitacoes-uso/4/confirmar-liberacao');
    expect(req.request.method).toBe('PATCH');
    req.flush(null);
  });

  it('pendentes: GET em /pendentes (RF39)', () => {
    servico.pendentes().subscribe();
    const req = backFalso.expectOne('/api/solicitacoes-uso/pendentes');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('aprovar: PATCH em /{id}/aprovar (RF40)', () => {
    servico.aprovar(4).subscribe();
    const req = backFalso.expectOne('/api/solicitacoes-uso/4/aprovar');
    expect(req.request.method).toBe('PATCH');
    req.flush(null);
  });

  it('reprovar: PATCH em /{id}/reprovar com a justificativa (RF41)', () => {
    servico.reprovar(4, 'Ponto em manutencao').subscribe();
    const req = backFalso.expectOne('/api/solicitacoes-uso/4/reprovar');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ justificativa: 'Ponto em manutencao' });
    req.flush(null);
  });
});

describe('formatos da solicitacao', () => {
  it('data em dd/mm/aaaa e horario sem segundos', () => {
    expect(dataBr('2026-10-21')).toBe('21/10/2026');
    expect(faixaHorario('08:00:00', '10:00:00')).toBe('08:00 às 10:00');
  });
});