import { CrudConfig } from '../../../shared/crud/campo-config.model';
import { Usuario } from './usuario.model';

// RF26 e RF27 sobre /api/usuarios (BACK #27). Perfis acumulaveis (RF04).
// COLABORADOR nao e oferecido: o back recusa (422), porque esse perfil nasce do cadastro de fiscal (QA-12).
// Ao editar um fiscal, o COLABORADOR que ele ja tem e mantido pelo back.
// Senha inicial so no cadastro (RNF08: o back faz o hash); depois, so pela troca de senha.
export const USUARIO_CONFIG: CrudConfig<Usuario> = {
  titulo: 'Usuários',
  endpoint: '/api/usuarios',
  colunas: [
    { campo: 'nome', label: 'Nome' },
    { campo: 'login', label: 'Login (e-mail)' },
    { campo: 'perfis', label: 'Perfis' },
    { campo: 'status', label: 'Status', tipo: 'status' },
  ],
  campos: [
    { nome: 'nome', label: 'Nome', tipo: 'texto', obrigatorio: true, maxLength: 150 },
    { nome: 'login', label: 'Login (e-mail)', tipo: 'email', obrigatorio: true, maxLength: 120 },
    { nome: 'telefone', label: 'Telefone', tipo: 'telefone' },
    {
      nome: 'perfis',
      label: 'Perfis',
      tipo: 'selecao-multipla',
      obrigatorio: true,
      opcoes: [
        { valor: 'ADMINISTRADOR', label: 'Administrador' },
        { valor: 'USUARIO', label: 'Usuário' },
      ],
    },
    {
      nome: 'senhaInicial',
      label: 'Senha inicial',
      tipo: 'senha',
      obrigatorio: true,
      minLength: 8,
      maxLength: 72,
      somenteNoCadastro: true,
    },
  ],
  filtros: [
    { campo: 'nome', label: 'Nome' },
    { campo: 'login', label: 'Login' },
    { campo: 'status', label: 'Status', tipo: 'status' },
  ],
};