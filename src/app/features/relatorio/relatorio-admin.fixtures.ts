import { RelatorioFiscais, RelatorioHierarquico } from './relatorio-admin.model';

export const HIERARQUIA: RelatorioHierarquico = {
  emitidoPor: 'Administrador do sistema',
  emitidoEm: '2026-10-21T18:26:21.359917482',
  orgaos: [
    { sigla: 'OAG-REL', nome: 'Orgao sem UC', status: 'ATIVO', unidades: [] },
    {
      sigla: 'OAG-TESTE', nome: 'Orgao gestor de teste', status: 'ATIVO',
      unidades: [
        { sigla: 'UC-REL', nome: 'UC sem area', status: 'ATIVO', areas: [] },
        {
          sigla: 'UC-TESTE', nome: 'Unidade de teste', status: 'ATIVO',
          areas: [{ sigla: 'AM-REL2', descricao: 'Area teste', status: 'INATIVO', responsavelTecnico: 'Ana', tiposManejo: ['Pesquisa REL', 'Visitacao REL'] }],
        },
      ],
    },
  ],
};

export const FISCAIS: RelatorioFiscais = {
  emitidoPor: 'Administrador do sistema',
  emitidoEm: '2026-10-21T18:26:21.422323329',
  fiscais: [{ nome: 'Colaborador de teste', matricula: 'F-0001', status: 'INATIVO', ucSigla: 'UC-TESTE', ucNome: 'Unidade de teste' }],
};