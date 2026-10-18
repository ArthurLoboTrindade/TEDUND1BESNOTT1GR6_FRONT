import { EntidadeBase } from '../../../core/models/entidade-base.model';

// ERS RF21: fiscal = colaborador com matricula, ligado a uma UC (RN05).
export interface Fiscal extends EntidadeBase {
  matricula: string;
  nome: string;
  email: string;
  telefone?: string;
  unidadeConservacaoId: number;
}