import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PontoMonitoramento } from '../ponto/ponto.model';
import { RelatorioPontos } from './relatorio-admin.model';
import { RelatorioImpressaoComponent } from './relatorio-impressao.component';
import { RelatorioService } from './relatorio.service';

function torreInativa(): PontoMonitoramento {
  return {
    id: 1,
    sigla: 'REL-T1',
    nome: 'Torre do relatorio',
    tipo: 'TORRE_OBSERVACAO',
    capacidade: { valor: 5, unidade: 'PESSOAS' },
    coordenadas: { latitude: -12.9, longitude: -38.5 },
    disponibilidade: 'DISPONIVEL',
    motivoInativacao: 'MANUTENCAO',
    equipamentos: [{ tipo: 'CAMERA', descricao: 'Camera de trilha' }],
    softwares: [
      {
        nome: 'Monitor',
        urlDownload: 'https://exemplo.org/monitor',
        tipoLicenca: 'SOFTWARE_LIVRE',
        objetivo: 'Contagem',
        especiesAtividades: ['Mico-leao-dourado'],
      },
    ],
    dataCadastro: '2026-10-19T15:32:17',
    status: 'INATIVO',
  };
}

function abrir(resposta: Observable<RelatorioPontos>): HTMLElement {
  TestBed.configureTestingModule({
    imports: [RelatorioImpressaoComponent],
    providers: [{ provide: RelatorioService, useValue: { pontosDoColaborador: () => resposta } }],
  });
  const fixture = TestBed.createComponent(RelatorioImpressaoComponent);
  fixture.detectChanges();
  return fixture.nativeElement;
}

const esperar = () => new Promise((fim) => setTimeout(fim));

describe('RelatorioImpressaoComponent', () => {
  afterEach(() => vi.restoreAllMocks());

  it('com os dados na tela, abre a impressao uma vez', async () => {
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const tela = abrir(of({ emitidoPor: 'Colaborador de teste', emitidoEm: '2026-10-22T11:20:00', pontos: [torreInativa()] }));

    expect(tela.querySelector('.emissao')?.textContent).toContain('Emitido por Colaborador de teste em 22/10/2026 11:20');
    expect(tela.querySelectorAll('tr.ponto').length).toBe(1);
    await esperar();
    expect(imprimir).toHaveBeenCalledTimes(1);
  });

  it('enquanto os dados nao chegam, nao imprime', async () => {
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const tela = abrir(new Observable<RelatorioPontos>());

    await esperar();
    expect(tela.textContent).toContain('Carregando');
    expect(imprimir).not.toHaveBeenCalled();
  });

  it('se a busca falha, mostra a mensagem e nao imprime', async () => {
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const tela = abrir(throwError(() => new Error('403')));

    await esperar();
    expect(tela.querySelector('.erro')?.textContent).toContain('Não foi possível carregar');
    expect(imprimir).not.toHaveBeenCalled();
  });
});