import { EntidadeBase } from '../../../core/models/entidade-base.model';

export interface Responsavel {
  nome: string;
  cargo?: string;
  email?: string;
  telefone?: string;
}

// ERS C.3: AreaManejo (RF17). Pertence a uma UC (RN04) e oferece um ou mais tipos de manejo.
export interface AreaManejo extends EntidadeBase {
  sigla: string;
  descricao?: string;
  unidadeConservacaoId: number;
  tiposManejoIds: number[];
  responsavelTecnico: Responsavel;
}