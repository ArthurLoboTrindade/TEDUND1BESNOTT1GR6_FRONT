import { describe, expect, it } from 'vitest';
import { pontoParaEnvio, pontoParaTela } from './ponto.formulario';
import { PontoMonitoramento } from './ponto.model';

const TORRE = {
  id: 1, sigla: 'TO-01', nome: 'Torre', tipo: 'TORRE_OBSERVACAO', disponibilidade: 'DISPONIVEL', status: 'ATIVO',
  capacidade: { valor: 4, unidade: 'PESSOAS' }, coordenadas: { latitude: -12.9, longitude: -38.5 },
  equipamentos: [{ tipo: 'CAMERA', descricao: 'Termica' }, { tipo: 'SENSOR', descricao: 'Umidade' }],
  softwares: [{ nome: 'FaunaCam', urlDownload: 'https://x.org', tipoLicenca: 'SOFTWARE_LIVRE', objetivo: 'Aves', especiesAtividades: ['Arara-azul', 'Tucano'] }],
} as unknown as PontoMonitoramento;

describe('formulario do ponto (RN16)', () => {
  it('trilha sem equipamento e software: vai com as listas vazias', () => {
    const corpo = pontoParaEnvio({ sigla: 'TR-01', equipamento: { tipo: null, descricao: null }, software: { nome: null } }, null);
    expect(corpo).toEqual({ sigla: 'TR-01', equipamentos: [], softwares: [] });
  });

  it('torre: os campos planos viram listas e as especies sao separadas por virgula', () => {
    const corpo = pontoParaEnvio(
      {
        sigla: 'TO-01',
        equipamento: { tipo: 'CAMERA', descricao: 'Termica' },
        software: { nome: 'FaunaCam', urlDownload: 'https://x.org', tipoLicenca: 'SOFTWARE_LIVRE', objetivo: 'Aves', especies: 'Arara-azul,  Tucano , ' },
      },
      null,
    );
    expect(corpo['equipamentos']).toEqual([{ tipo: 'CAMERA', descricao: 'Termica' }]);
    expect((corpo['softwares'] as { especiesAtividades: string[] }[])[0].especiesAtividades).toEqual(['Arara-azul', 'Tucano']);
  });

  it('edicao: mostra o primeiro de cada lista e preserva os demais ao salvar', () => {
    const tela = pontoParaTela(TORRE) as { equipamento: object; software: { especies: string } };
    expect(tela.software.especies).toBe('Arara-azul, Tucano');
    const corpo = pontoParaEnvio({ equipamento: tela.equipamento, software: tela.software }, TORRE);
    expect((corpo['equipamentos'] as unknown[]).length).toBe(2);
  });
});