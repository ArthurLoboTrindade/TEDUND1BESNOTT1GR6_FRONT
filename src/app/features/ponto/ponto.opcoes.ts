import { OpcaoCampo } from '../../shared/crud/campo-config.model';

// Rotulos dos enums do ponto, num lugar so: usados no formulario (ponto.config.ts) e no relatorio.

export const TIPOS_PONTO: OpcaoCampo[] = [
  { valor: 'TRILHA_PESQUISA', label: 'Trilha de pesquisa' },
  { valor: 'VIVEIRO_FLORESTAL', label: 'Viveiro florestal' },
  { valor: 'TORRE_OBSERVACAO', label: 'Torre de observação' },
  { valor: 'POSTO_FISCALIZACAO', label: 'Posto de fiscalização' },
];

// RF36
export const MOTIVOS_INATIVACAO_PONTO: OpcaoCampo[] = [
  { valor: 'MANUTENCAO', label: 'Manutenção' },
  { valor: 'AREA_EMBARGADA', label: 'Área embargada' },
  { valor: 'RECUPERACAO_AMBIENTAL', label: 'Recuperação ambiental' },
  { valor: 'OUTRO', label: 'Outro' },
];

export const TIPOS_EQUIPAMENTO: OpcaoCampo[] = [
  { valor: 'CAMERA', label: 'Câmera' },
  { valor: 'SENSOR', label: 'Sensor' },
  { valor: 'ESTACAO_METEOROLOGICA', label: 'Estação meteorológica' },
  { valor: 'OUTRO', label: 'Outro' },
];

export const TIPOS_LICENCA: OpcaoCampo[] = [
  { valor: 'SOFTWARE_LIVRE', label: 'Livre' },
  { valor: 'PROPRIETARIO', label: 'Proprietário' },
];

export function rotulo(opcoes: OpcaoCampo[], valor: string): string {
  return opcoes.find((opcao) => opcao.valor === valor)?.label ?? valor;
}