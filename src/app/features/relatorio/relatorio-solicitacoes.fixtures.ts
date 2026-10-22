import { RelatorioSolicitacoes, SolicitacaoRelatorioLinha } from './relatorio-solicitacoes.model';

/** Dados de teste dos relatorios de solicitacoes (RF46 e RF55). */
export const SOLICITACOES_AVALIADAS: SolicitacaoRelatorioLinha[] = [
  {
    id: 4, tipo: 'USO', pontoSigla: 'P-REL4A', solicitanteNome: 'Usuario de teste',
    dataUso: '2027-07-02', horaInicio: '07:00:00', horaFim: '08:00:00', equipamentos: [], softwares: [],
    status: 'REPROVADA', resultado: 'REPROVADA', justificativa: 'Area em manutencao',
    dataSolicitacao: '2026-10-21T23:07:06.808651', dataAvaliacao: '2026-10-21T23:07:07.136037',
  },
  {
    id: 3, tipo: 'USO', pontoSigla: 'P-REL4A', solicitanteNome: 'Usuario de teste',
    dataUso: '2027-07-01', horaInicio: '07:00:00', horaFim: '08:00:00', equipamentos: [], softwares: [],
    status: 'CONCLUIDA', resultado: 'APROVADA', justificativa: null,
    dataSolicitacao: '2026-10-21T23:07:06.77852', dataAvaliacao: '2026-10-21T23:07:07.091416',
  },
  {
    id: 9, tipo: 'INSTALACAO', pontoSigla: 'P-REL4A', solicitanteNome: 'Usuario de teste',
    dataUso: null, horaInicio: null, horaFim: null, equipamentos: ['CAMERA', 'SENSOR'], softwares: ['Monitor'],
    status: 'APROVADA', resultado: 'APROVADA', justificativa: null,
    dataSolicitacao: '2026-10-21T23:10:00', dataAvaliacao: '2026-10-21T23:11:00',
  },
];

/** RF55: as do usuario logado, em todos os status. */
export const MINHAS_SOLICITACOES: SolicitacaoRelatorioLinha[] = [
  {
    id: 12, tipo: 'USO', pontoSigla: 'P-REL5A', solicitanteNome: 'Usuario de teste',
    dataUso: '2027-08-02', horaInicio: '09:00:00', horaFim: '10:00:00', equipamentos: [], softwares: [],
    status: 'PENDENTE', resultado: null, justificativa: null,
    dataSolicitacao: '2026-10-22T10:00:00', dataAvaliacao: null,
  },
  {
    id: 11, tipo: 'USO', pontoSigla: 'P-REL5A', solicitanteNome: 'Usuario de teste',
    dataUso: '2027-08-01', horaInicio: '07:00:00', horaFim: '08:00:00', equipamentos: [], softwares: [],
    status: 'REPROVADA', resultado: 'REPROVADA', justificativa: 'Area em manutencao',
    dataSolicitacao: '2026-10-22T09:00:00', dataAvaliacao: '2026-10-22T09:30:00',
  },
];

/** RF55 + RN24: a resposta inteira do back, com o emissor. */
export const RELATORIO_MINHAS: RelatorioSolicitacoes = {
  emitidoPor: 'Usuario de teste',
  emitidoEm: '2026-10-22T11:15:00',
  solicitacoes: MINHAS_SOLICITACOES,
};

/** RF46 + RN24: a resposta inteira do back para o colaborador. */
export const RELATORIO_AVALIADAS: RelatorioSolicitacoes = {
  emitidoPor: 'Colaborador de teste',
  emitidoEm: '2026-10-22T11:20:00',
  solicitacoes: SOLICITACOES_AVALIADAS,
};

/** Resposta vazia, com emissor, para os testes que nao olham as solicitacoes. */
export const SEM_SOLICITACOES: RelatorioSolicitacoes = {
  emitidoPor: 'X',
  emitidoEm: '2026-10-22T11:15:00',
  solicitacoes: [],
};
