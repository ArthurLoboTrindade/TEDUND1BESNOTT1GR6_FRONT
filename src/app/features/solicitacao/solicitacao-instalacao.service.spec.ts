import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SolicitacaoInstalacao } from './solicitacao-instalacao.model';
import {
  instalacaoParaEnvio,
  instalacaoParaTela,
  separarEspecies,
  SolicitacaoInstalacaoService,
} from './solicitacao-instalacao.service';

describe('SolicitacaoInstalacaoService', () => {
  let servico: SolicitacaoInstalacaoService;
  let backFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servico = TestBed.inject(SolicitacaoInstalacaoService);
    backFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backFalso.verify());

  it('listar: GET nas solicitacoes do usuario', () => {
    servico.listar().subscribe();
    const req = backFalso.expectOne('/api/solicitacoes-instalacao');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('criar: POST com o corpo', () => {
    servico.criar({ pontoId: 1, equipamentos: ['CAMERA'], softwares: [] }).subscribe();
    const req = backFalso.expectOne('/api/solicitacoes-instalacao');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ pontoId: 1, equipamentos: ['CAMERA'], softwares: [] });
    req.flush({});
  });

  it('editar: PUT no id', () => {
    servico.editar(4, {}).subscribe();
    const req = backFalso.expectOne('/api/solicitacoes-instalacao/4');
    expect(req.request.method).toBe('PUT');
    req.flush({});
  });

  it('cancelar: PATCH em /{id}/cancelar', () => {
    servico.cancelar(4).subscribe();
    const req = backFalso.expectOne('/api/solicitacoes-instalacao/4/cancelar');
    expect(req.request.method).toBe('PATCH');
    req.flush(null);
  });

  it('pendentes e aprovadas: GET nas filas do colaborador (RF42, RF44)', () => {
    servico.pendentes().subscribe();
    servico.aprovadas().subscribe();
    backFalso.expectOne('/api/solicitacoes-instalacao/pendentes').flush([]);
    backFalso.expectOne('/api/solicitacoes-instalacao/aprovadas').flush([]);
  });

  it('aprovar: PATCH em /{id}/aprovar (RF43)', () => {
    servico.aprovar(4).subscribe();
    const req = backFalso.expectOne('/api/solicitacoes-instalacao/4/aprovar');
    expect(req.request.method).toBe('PATCH');
    req.flush(null);
  });

  it('reprovar: PATCH em /{id}/reprovar com a justificativa (RF45)', () => {
    servico.reprovar(4, 'Ponto em manutencao').subscribe();
    const req = backFalso.expectOne('/api/solicitacoes-instalacao/4/reprovar');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ justificativa: 'Ponto em manutencao' });
    req.flush(null);
  });

  it('concluir: PATCH em /{id}/concluir com as especies por software (RF44)', () => {
    servico.concluir(4, [['Arara-azul'], ['Umidade']]).subscribe();
    const req = backFalso.expectOne('/api/solicitacoes-instalacao/4/concluir');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ especiesPorSoftware: [['Arara-azul'], ['Umidade']] });
    req.flush(null);
  });
});

const PEDIDO = {
  id: 1, pontoId: 1, pontoSigla: 'TR-01', pontoNome: 'Trilha', solicitanteId: 3, solicitanteNome: 'Usuario',
  equipamentos: ['CAMERA'], status: 'PENDENTE', justificativa: null, dataSolicitacao: '', dataInstalacao: null,
  softwares: [
    { nome: 'FaunaCam', urlDownload: 'https://x.org', tipoLicenca: 'SOFTWARE_LIVRE', objetivo: 'Aves' },
    { nome: 'ClimaLog', urlDownload: 'https://y.org', tipoLicenca: 'PROPRIETARIO', objetivo: null },
  ],
} as unknown as SolicitacaoInstalacao;

describe('formulario da instalacao', () => {
  it('sem software: vai so com os equipamentos e a lista de softwares vazia', () => {
    const corpo = instalacaoParaEnvio({ pontoId: 1, equipamentos: ['CAMERA', 'SENSOR'], software: { nome: null } }, null);
    expect(corpo).toEqual({ pontoId: 1, equipamentos: ['CAMERA', 'SENSOR'], softwares: [] });
  });

  it('edicao: mostra o primeiro software e preserva os demais ao salvar', () => {
    const tela = instalacaoParaTela(PEDIDO) as { software: { nome: string } };
    expect(tela.software.nome).toBe('FaunaCam');
    const corpo = instalacaoParaEnvio({ pontoId: 1, equipamentos: ['CAMERA'], software: tela.software }, PEDIDO);
    expect((corpo['softwares'] as unknown[]).length).toBe(2);
  });

  it('separarEspecies: separa por virgula, apara e ignora vazios', () => {
    expect(separarEspecies('Arara-azul,  Tucano , ')).toEqual(['Arara-azul', 'Tucano']);
    expect(separarEspecies('  ')).toEqual([]);
  });
});