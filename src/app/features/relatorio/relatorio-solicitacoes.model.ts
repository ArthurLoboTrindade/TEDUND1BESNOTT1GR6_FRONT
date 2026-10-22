import { dataBr, faixaHorario } from '../solicitacao/solicitacao-uso.service';
import { nomesEquipamentos } from '../solicitacao/solicitacao-instalacao.service';
import { ROTULOS_STATUS_SOLICITACAO, StatusSolicitacao } from '../solicitacao/solicitacao-uso.model';
import { EmissaoRelatorio } from './relatorio-admin.model';

// RF46 (colaborador) e RF55 (usuario): uma solicitacao de uso ou de instalacao no relatorio.
// Mesmos nomes do SolicitacaoRelatorioLinha do back.
export interface SolicitacaoRelatorioLinha {
  id: number;
  tipo: 'USO' | 'INSTALACAO';
  pontoSigla: string;
  solicitanteNome: string;
  dataUso: string | null; 
  horaInicio: string | null;
  horaFim: string | null;
  equipamentos: string[]; 
  softwares: string[];
  status: StatusSolicitacao;
  resultado: 'APROVADA' | 'REPROVADA' | null; 
  justificativa: string | null;
  dataSolicitacao: string;
  dataAvaliacao: string | null;
}

// RF55 + RN24: as solicitacoes do usuario com o emissor e a data e hora (RelatorioSolicitacoesResponse do back).
export interface RelatorioSolicitacoes extends EmissaoRelatorio {
  solicitacoes: SolicitacaoRelatorioLinha[];
}

export function tipoSolicitacao(linha: SolicitacaoRelatorioLinha): string {
  return linha.tipo === 'USO' ? 'Uso' : 'Instalação';
}

/** USO: "01/07/2027, 07:00 às 08:00". INSTALACAO: "Câmera, Sensor; Monitor". */
export function resumoSolicitacao(linha: SolicitacaoRelatorioLinha): string {
  if (linha.tipo === 'USO') {
    return `${dataBr(linha.dataUso)}, ${faixaHorario(linha.horaInicio ?? '', linha.horaFim ?? '')}`;
  }
  const partes: string[] = [];
  if (linha.equipamentos.length) {
    partes.push(nomesEquipamentos(linha.equipamentos));
  }
  if (linha.softwares.length) {
    partes.push(linha.softwares.join(', '));
  }
  return partes.join('; ') || '—';
}

export function resultadoSolicitacao(linha: SolicitacaoRelatorioLinha): string {
  if (linha.resultado === 'APROVADA') {
    return 'Aprovada';
  }
  if (linha.resultado === 'REPROVADA') {
    return 'Reprovada';
  }
  return ROTULOS_STATUS_SOLICITACAO[linha.status] ?? linha.status;
}
