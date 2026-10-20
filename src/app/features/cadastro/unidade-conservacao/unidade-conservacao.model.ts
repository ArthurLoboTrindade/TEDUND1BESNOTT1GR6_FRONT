import { EntidadeBase } from '../../../core/models/entidade-base.model';

export interface Contato {
  email?: string;
  telefone?: string;
}

export interface Responsavel {
  nome: string;
  cargo?: string;
  email?: string;
  telefone?: string;
}

// ERS C.3: UnidadeConservacao (RF13). Pertence a um OAG (RN03).
export interface UnidadeConservacao extends EntidadeBase {
  sigla: string;
  nome: string;
  contato?: Contato;
  gestor: Responsavel;
  orgaoGestorId: number;
}