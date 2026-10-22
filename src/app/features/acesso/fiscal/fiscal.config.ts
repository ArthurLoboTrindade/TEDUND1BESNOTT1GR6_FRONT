import { CrudConfig } from '../../../shared/crud/campo-config.model';
import { MOTIVOS_INATIVACAO_FISCAL } from './fiscal-historico';
import { Fiscal } from './fiscal.model';
import { HistoricoFiscalDialogComponent } from './historico-fiscal-dialog.component';

// RF21 a RF25 sobre /api/fiscais (BACK #33).
// O e-mail vira o login (nao muda na edicao); senha inicial so no cadastro (RNF08: o back faz o hash).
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
  // RF25: historico de status (inativacoes e reativacoes)
  acoesExtras: [{ rotulo: 'Histórico', componente: HistoricoFiscalDialogComponent, largura: '640px' }],
  // RF23: motivo obrigatorio e descricao, gravados no historico com o autor
  motivosInativacao: MOTIVOS_INATIVACAO_FISCAL,
  inativacaoComDescricao: true,
};