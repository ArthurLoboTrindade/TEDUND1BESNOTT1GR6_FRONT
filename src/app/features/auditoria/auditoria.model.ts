// Log de auditoria (RF28, RF29, RNF21). So leitura: o log nao pode ser alterado nem excluido (RNF22).
export type AcaoAuditoria =
  | 'LOGIN'
  | 'LOGIN_FALHA'
  | 'LOGOUT'
  | 'CRIACAO'
  | 'ALTERACAO'
  | 'INATIVACAO'
  | 'REATIVACAO'
  | 'EXCLUSAO'
  | 'APROVACAO'
  | 'REPROVACAO'
  | 'CANCELAMENTO'
  | 'LIBERACAO'
  | 'EMISSAO_RELATORIO';

export interface LogAuditoria {
  id: number;
  dataHora: string;
  usuarioId: number | null;
  ip: string | null;
  acao: AcaoAuditoria;
  entidade: string | null;
  entidadeId: string | null;
  valorAnterior: Record<string, unknown> | null;
  valorNovo: Record<string, unknown> | null;
}

export interface FiltroAuditoria {
  inicio: string | null;
  fim: string | null;
  usuarioId: number | null;
  entidade: string | null;
  acao: AcaoAuditoria | null;
}

export const ACOES_AUDITORIA: { valor: AcaoAuditoria; label: string }[] = [
  { valor: 'LOGIN', label: 'Login' },
  { valor: 'LOGIN_FALHA', label: 'Falha de login' },
  { valor: 'LOGOUT', label: 'Logout' },
  { valor: 'CRIACAO', label: 'Inclusão' },
  { valor: 'ALTERACAO', label: 'Alteração' },
  { valor: 'INATIVACAO', label: 'Inativação' },
  { valor: 'REATIVACAO', label: 'Reativação' },
  { valor: 'EXCLUSAO', label: 'Exclusão' },
  { valor: 'APROVACAO', label: 'Aprovação' },
  { valor: 'REPROVACAO', label: 'Reprovação' },
  { valor: 'CANCELAMENTO', label: 'Cancelamento' },
  { valor: 'LIBERACAO', label: 'Liberação' },
  { valor: 'EMISSAO_RELATORIO', label: 'Emissão de relatório' },
];