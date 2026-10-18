import { CrudConfig } from '../../../shared/crud/campo-config.model';
import { Usuario } from './usuario.model';

// PROVISORIO (18/10): tela preparada antes do endpoint existir. Os nomes dos campos seguem a ERS
// e o padrao do back (ex.: unidadeConservacaoId, como no Fiscal). Quando o endpoint sair,
// conferir os nomes com o Request/Response do back e ajustar so este arquivo e o model.
// RF26 e RF27 (perfis acumulaveis, RF04).
// PENDENTE: senha inicial (depende de como o back vai gerar a credencial).
export const USUARIO_CONFIG: CrudConfig<Usuario> = {
  titulo: 'Usuários',
  endpoint: '/api/usuarios',
  colunas: [
    { campo: 'nome', label: 'Nome' },
    { campo: 'login', label: 'Login (e-mail)' },
    { campo: 'status', label: 'Status', tipo: 'status' },
  ],
  campos: [
    { nome: 'nome', label: 'Nome', tipo: 'texto', obrigatorio: true, maxLength: 150 },
    { nome: 'login', label: 'Login (e-mail)', tipo: 'email', obrigatorio: true, maxLength: 120 },
    { nome: 'contato.telefone', label: 'Telefone', tipo: 'telefone' },
    {
      nome: 'perfis',
      label: 'Perfis',
      tipo: 'selecao-multipla',
      obrigatorio: true,
      opcoes: [
        { valor: 'ADMINISTRADOR', label: 'Administrador' },
        { valor: 'COLABORADOR', label: 'Colaborador' },
        { valor: 'USUARIO', label: 'Usuário' },
      ],
    },
  ],
  filtros: [
    { campo: 'nome', label: 'Nome' },
    { campo: 'status', label: 'Status', tipo: 'status' },
  ],
};