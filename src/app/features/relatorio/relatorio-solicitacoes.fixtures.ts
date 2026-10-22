import { SolicitacaoRelatorioLinha } from './relatorio-solicitacoes.model';

/** Dados de teste dos relatorios de solicitacoes (RF46; o RF55 reaproveita). */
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
