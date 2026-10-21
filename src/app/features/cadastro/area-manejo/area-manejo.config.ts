import { CrudConfig } from '../../../shared/crud/campo-config.model';
import { AreaManejo } from './area-manejo.model';

// Ligada ao back real (/api/areas-manejo, BACK #45); nomes conferidos com o AreaManejoRequest/Response.
// Filtros que o back aceita: unidadeConservacaoId e status.
// UC e tipos de manejo inativos aparecem desabilitados no select (RN20).
// RF17 a RF20.
export const AREA_MANEJO_CONFIG: CrudConfig<AreaManejo> = {
  titulo: 'Áreas de manejo',
  endpoint: '/api/areas-manejo',
  colunas: [
    { campo: 'sigla', label: 'Sigla' },
    { campo: 'descricao', label: 'Descrição' },
    { campo: 'status', label: 'Status', tipo: 'status' },
  ],
  campos: [
    { nome: 'sigla', label: 'Sigla', tipo: 'texto', obrigatorio: true, maxLength: 20 },
    { nome: 'descricao', label: 'Descrição', tipo: 'texto', maxLength: 500 },
    {
      nome: 'unidadeConservacaoId',
      label: 'Unidade de conservação',
      tipo: 'selecao',
      obrigatorio: true,
      opcoesDe: { endpoint: '/api/unidades-conservacao', label: 'sigla' },
    },
    {
      nome: 'tiposManejoIds',
      label: 'Tipos de manejo oferecidos',
      tipo: 'selecao-multipla',
      obrigatorio: true,
      opcoesDe: { endpoint: '/api/tipos-manejo', label: 'nome' },
    },
    { nome: 'responsavelTecnico.nome', label: 'Responsável técnico - nome', tipo: 'texto', obrigatorio: true, maxLength: 150 },
    { nome: 'responsavelTecnico.cargo', label: 'Responsável técnico - cargo', tipo: 'texto', maxLength: 100 },
    { nome: 'responsavelTecnico.email', label: 'Responsável técnico - e-mail', tipo: 'email', maxLength: 120 },
    { nome: 'responsavelTecnico.telefone', label: 'Responsável técnico - telefone', tipo: 'telefone' },
  ],
  filtros: [
    { campo: 'unidadeConservacaoId', label: 'UC', tipo: 'selecao', opcoesDe: { endpoint: '/api/unidades-conservacao', label: 'sigla' } },
    { campo: 'status', label: 'Status', tipo: 'status' },
  ],
};