import { OpcaoCampo } from '../../shared/crud/campo-config.model';
import { StatusSolicitacao } from './solicitacao-uso.model';

// RF52 a RF54: o USUARIO pede a instalacao de equipamentos e/ou softwares num ponto.
export interface SoftwareInstalacao {
  nome: string;
  urlDownload: string;
  tipoLicenca: string;
  objetivo: string | null;
}

export interface SolicitacaoInstalacao {
  id: number;
  pontoId: number;
  pontoSigla: string;
  pontoNome: string;
  solicitanteId: number;
  solicitanteNome: string;
  equipamentos: string[]; // tipos: CAMERA, SENSOR, ESTACAO_METEOROLOGICA, OUTRO
  softwares: SoftwareInstalacao[];
  status: StatusSolicitacao;
  justificativa: string | null;
  dataSolicitacao: string;
  dataInstalacao: string | null; // preenchida quando o colaborador conclui (RF44)
}

export const LICENCAS_SOFTWARE: OpcaoCampo[] = [
  { valor: 'SOFTWARE_LIVRE', label: 'Livre' },
  { valor: 'PROPRIETARIO', label: 'Proprietário' },
];