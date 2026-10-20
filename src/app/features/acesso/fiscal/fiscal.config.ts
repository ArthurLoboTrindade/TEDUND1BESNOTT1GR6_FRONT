import { CrudConfig } from '../../../shared/crud/campo-config.model';
import { Fiscal } from './fiscal.model';

// RF21 a RF24 sobre /api/fiscais (BACK #33).
// O e-mail vira o login (nao muda na edicao); senha inicial so no cadastro (RNF08: o back faz o hash).
// PENDENTE: selecao da UC (RN05) quando /api/unidades-conservacao existir; historico de status (RF25).
export const FISCAL_CONFIG: CrudConfig<Fiscal> = {
  titulo: 'Fiscais',
  endpoint: '/api/fiscais',
  colunas: [
    { campo: 'matricula', label: 'Matrícula' },
    { campo: 'nome', label: 'Nome' },
    { campo: 'email', label: 'E-mail (login)' },
    { campo: 'status', label: 'Status', tipo: 'status' },
  ],
  campos: [
    { nome: 'matricula', label: 'Matrícula', tipo: 'texto', obrigatorio: true, maxLength: 30 },
    { nome: 'nome', label: 'Nome completo', tipo: 'texto', obrigatorio: true, maxLength: 150 },
    { nome: 'email', label: 'E-mail (login)', tipo: 'email', obrigatorio: true, maxLength: 120 },
    { nome: 'telefone', label: 'Telefone', tipo: 'telefone' },
    {
      nome: 'unidadeConservacaoId',
      label: 'Unidade de conservação',
      tipo: 'selecao',
      obrigatorio: true,
      opcoesDe: { endpoint: '/api/unidades-conservacao', label: 'sigla' },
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
  filtros: [{ campo: 'status', label: 'Status', tipo: 'status' }],
  // RF23: motivo obrigatorio e descricao, gravados no historico com o autor
  motivosInativacao: [
    { valor: 'AFASTAMENTO', label: 'Afastamento' },
    { valor: 'DESLIGAMENTO', label: 'Desligamento' },
    { valor: 'SUSPENSAO_CONTRATUAL', label: 'Suspensão contratual' },
    { valor: 'OUTRO', label: 'Outro' },
  ],
  inativacaoComDescricao: true,
};