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

// ERS C.3: OrgaoAmbientalGestor (RF07).
export interface OrgaoGestor extends EntidadeBase {
  sigla: string;
  nome: string;
  contato?: Contato;
  diretorGeral: Responsavel;
}