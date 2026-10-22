import { StatusCadastro } from '../../core/models/entidade-base.model';
import { PontoMonitoramento } from '../ponto/ponto.model';

// RN24: os relatorios identificam o emissor e a data e hora (do servidor).
export interface EmissaoRelatorio {
  emitidoPor: string;
  emitidoEm: string;
}

// RF30: OAG -> UC -> Areas de Manejo (mesmos nomes do RelatorioHierarquicoResponse do back).
export interface AreaRelatorio {
  sigla: string;
  descricao: string | null;
  status: StatusCadastro;
  responsavelTecnico: string | null;
  tiposManejo: string[];
}

export interface UnidadeRelatorio {
  sigla: string;
  nome: string;
  status: StatusCadastro;
  areas: AreaRelatorio[];
}

export interface OrgaoRelatorio {
  sigla: string;
  nome: string;
  status: StatusCadastro;
  unidades: UnidadeRelatorio[];
}

export interface RelatorioHierarquico extends EmissaoRelatorio {
  orgaos: OrgaoRelatorio[];
}

// RF31: fiscais e suas UCs (sem e-mail e telefone, RNF37).
export interface FiscalRelatorio {
  nome: string;
  matricula: string;
  status: StatusCadastro;
  ucSigla: string;
  ucNome: string;
}

export interface RelatorioFiscais extends EmissaoRelatorio {
  fiscais: FiscalRelatorio[];
}

export function situacao(status: StatusCadastro): string {
  return status === 'ATIVO' ? 'Ativo' : 'Inativo';
}

// RF46 + RN24: pontos da UC do fiscal com o emissor (RelatorioPontosResponse do back).
export interface RelatorioPontos extends EmissaoRelatorio {
  pontos: PontoMonitoramento[];
}
