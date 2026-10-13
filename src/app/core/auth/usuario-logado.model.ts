import { Perfil } from './perfil';

/** Formato do UsuarioLogadoResponse do back. */
export interface UsuarioLogado {
  id: number;
  nome: string;
  login: string;
  perfis: Perfil[];
}