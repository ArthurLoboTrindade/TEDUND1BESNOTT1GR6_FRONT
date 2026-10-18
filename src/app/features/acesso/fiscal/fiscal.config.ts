import { CrudConfig } from '../../../shared/crud/campo-config.model';
import { Fiscal } from './fiscal.model';

// PROVISORIO (18/10): tela preparada antes do endpoint existir. Os nomes dos campos seguem a ERS
// e o padrao do back (ex.: unidadeConservacaoId, como no Fiscal). Quando o endpoint sair,
// conferir os nomes com o Request/Response do back e ajustar so este arquivo e o model.
// RF21 a RF24. O historico de status (RF25) e tela propria.
export const FISCAL_CONFIG: CrudConfig<Fiscal> = {
  titulo: 'Fiscais',
  endpoint: '/api/fiscais',
  colunas: [
    { campo: 'matricula', label: 'Matrícula' },
    { campo: 'nome', label: 'Nome' },
    { campo: 'status', label: 'Status', tipo: 'status' },
  ],
  campos: [
    { nome: 'matricula', label: 'Matrícula', tipo: 'texto', obrigatorio: true, maxLength: 30 },
    { nome: 'nome', label: 'Nome completo', tipo: 'texto', obrigatorio: true, maxLength: 150 },
    { nome: 'email', label: 'E-mail', tipo: 'email', obrigatorio: true, maxLength: 120 },
    { nome: 'telefone', label: 'Telefone', tipo: 'telefone' },
    {
      nome: 'unidadeConservacaoId',
      label: 'Unidade de conservação',
      tipo: 'selecao',
      obrigatorio: true,
      opcoesDe: { endpoint: '/api/unidades-conservacao', label: 'sigla' },
    },
  ],
  filtros: [
    { campo: 'matricula', label: 'Matrícula' },
    { campo: 'unidadeConservacaoId', label: 'UC', tipo: 'selecao', opcoesDe: { endpoint: '/api/unidades-conservacao', label: 'sigla' } },
    { campo: 'status', label: 'Status', tipo: 'status' },
  ],
  // RF23: motivo e descricao obrigatorios no historico
  motivosInativacao: [
    { valor: 'AFASTAMENTO', label: 'Afastamento' },
    { valor: 'DESLIGAMENTO', label: 'Desligamento' },
    { valor: 'SUSPENSAO_CONTRATUAL', label: 'Suspensão contratual' },
    { valor: 'OUTRO', label: 'Outro' },
  ],
  inativacaoComDescricao: true,
};