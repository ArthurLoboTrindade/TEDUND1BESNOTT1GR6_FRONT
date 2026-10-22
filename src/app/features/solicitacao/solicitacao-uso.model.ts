// RF47 a RF50: solicitacao de uso de um ponto, feita pelo USUARIO (pesquisador/produtor).
export type StatusSolicitacao = 'PENDENTE' | 'APROVADA' | 'REPROVADA' | 'CANCELADA' | 'CONCLUIDA';

export interface SolicitacaoUso {
  id: number;
  pontoId: number;
  pontoSigla: string;
  pontoNome: string;
  solicitanteId: number;
  solicitanteNome: string;
  dataUso: string; // yyyy-MM-dd
  horaInicio: string; // HH:mm:ss
  horaFim: string;
  status: StatusSolicitacao;
  justificativa: string | null; // RF50: motivo da reprovacao
  dataSolicitacao: string;
}

export const ROTULOS_STATUS_SOLICITACAO: Record<StatusSolicitacao, string> = {
  PENDENTE: 'Pendente',
  APROVADA: 'Aprovada',
  REPROVADA: 'Reprovada',
  CANCELADA: 'Cancelada',
  CONCLUIDA: 'Concluída',
};