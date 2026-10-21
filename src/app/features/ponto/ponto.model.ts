import { EntidadeBase } from '../../core/models/entidade-base.model';

// Espelho do PontoResponse do back (/api/pontos).
export type TipoPonto = 'TRILHA_PESQUISA' | 'TORRE_OBSERVACAO' | 'VIVEIRO_FLORESTAL' | 'POSTO_FISCALIZACAO';
export type Disponibilidade = 'DISPONIVEL' | 'INDISPONIVEL';

export interface Equipamento {
  tipo: string;
  descricao?: string;
}

export interface Software {
  nome: string;
  urlDownload: string;
  tipoLicenca: string;
  objetivo?: string;
  especiesAtividades: string[];
}

export interface PontoMonitoramento extends EntidadeBase {
  sigla: string;
  nome: string;
  tipo: TipoPonto;
  descricao?: string;
  capacidade: { valor: number; unidade: 'HECTARES' | 'PESSOAS' };
  coordenadas: { latitude: number; longitude: number };
  disponibilidade: Disponibilidade;
  motivoInativacao?: string;
  unidadeConservacaoId?: number;
  unidadeConservacaoSigla?: string; // RN06: vem pronta do back (o colaborador nao acessa /api/unidades-conservacao)
  equipamentos: Equipamento[];
  softwares: Software[];
}