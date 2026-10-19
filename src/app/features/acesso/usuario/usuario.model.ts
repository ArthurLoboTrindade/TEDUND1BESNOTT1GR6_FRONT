import { EntidadeBase } from '../../../core/models/entidade-base.model';
import { Perfil } from '../../../core/auth/perfil';

// Espelho do UsuarioRequest/UsuarioResponse do back (/api/usuarios, BACK #27).
export interface Usuario extends EntidadeBase {
  login: string;
  nome: string;
  email?: string;
  telefone?: string;
  perfis: Perfil[];
  senhaInicial?: string; // so no cadastro; o back nunca devolve
}