import { EntidadeBase } from '../../../core/models/entidade-base.model';
import { Perfil } from '../../../core/auth/perfil';

// Espelho provavel da entidade Usuario do back (branch feat/acesso-001-usuario-fiscal).
export interface Usuario extends EntidadeBase {
  login: string;
  nome: string;
  contato?: { email?: string; telefone?: string };
  perfis: Perfil[];
}