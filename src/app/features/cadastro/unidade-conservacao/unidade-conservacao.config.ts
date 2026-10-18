import { CrudConfig } from '../../../shared/crud/campo-config.model';
import { UnidadeConservacao } from './unidade-conservacao.model';

// PROVISORIO (18/10): tela preparada antes do endpoint existir. Os nomes dos campos seguem a ERS
// e o padrao do back (ex.: unidadeConservacaoId, como no Fiscal). Quando o endpoint sair,
// conferir os nomes com o Request/Response do back e ajustar so este arquivo e o model.
// RF13 a RF16. OAG inativo aparece desabilitado no select (RN20).
export const UNIDADE_CONSERVACAO_CONFIG: CrudConfig<UnidadeConservacao> = {
  titulo: 'Unidades de conservação',
  endpoint: '/api/unidades-conservacao',
  colunas: [
    { campo: 'sigla', label: 'Sigla' },
    { campo: 'nome', label: 'Nome' },
    { campo: 'status', label: 'Status', tipo: 'status' },
  ],
  campos: [
    { nome: 'sigla', label: 'Sigla', tipo: 'texto', obrigatorio: true, maxLength: 20 },
    { nome: 'nome', label: 'Nome', tipo: 'texto', obrigatorio: true, maxLength: 150 },
    {
      nome: 'orgaoGestorId',
      label: 'Órgão gestor (OAG)',
      tipo: 'selecao',
      obrigatorio: true,
      opcoesDe: { endpoint: '/api/orgaos-gestores', label: 'sigla' },
    },
    { nome: 'contato.email', label: 'E-mail central', tipo: 'email', maxLength: 120 },
    { nome: 'contato.telefone', label: 'Telefone central', tipo: 'telefone' },
    { nome: 'gestor.nome', label: 'Gestor - nome', tipo: 'texto', obrigatorio: true, maxLength: 150 },
    { nome: 'gestor.cargo', label: 'Gestor - cargo', tipo: 'texto', maxLength: 100 },
    { nome: 'gestor.email', label: 'Gestor - e-mail', tipo: 'email', maxLength: 120 },
    { nome: 'gestor.telefone', label: 'Gestor - telefone', tipo: 'telefone' },
  ],
  filtros: [
    { campo: 'orgaoGestorId', label: 'OAG', tipo: 'selecao', opcoesDe: { endpoint: '/api/orgaos-gestores', label: 'sigla' } },
    { campo: 'nome', label: 'Nome' },
    { campo: 'status', label: 'Status', tipo: 'status' },
  ],
};