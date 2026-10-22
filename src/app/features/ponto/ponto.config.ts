import { CrudConfig } from '../../shared/crud/campo-config.model';
import { pontoParaEnvio, pontoParaTela } from './ponto.formulario';
import { PontoMonitoramento } from './ponto.model';
import { MOTIVOS_INATIVACAO_PONTO, TIPOS_EQUIPAMENTO, TIPOS_LICENCA, TIPOS_PONTO } from './ponto.opcoes';

// Tela do ponto sobre a base generica (RF32 a RF38).
// Torre e posto exigem equipamento e software (RN16, RF34): o formulario mostra o primeiro de
// cada lista em campos planos, e pontoParaTela/pontoParaEnvio fazem a conversao.
// A UC do ponto vem do fiscal logado (RN06, RN17): nao ha campo de UC no formulario.
export const PONTO_CONFIG: CrudConfig<PontoMonitoramento> = {
  titulo: 'Pontos de monitoramento',
  endpoint: '/api/pontos',
  colunas: [
    { campo: 'sigla', label: 'Sigla' },
    { campo: 'nome', label: 'Nome' },
    { campo: 'tipo', label: 'Tipo' },
    { campo: 'disponibilidade', label: 'Disponibilidade' },
    { campo: 'unidadeConservacaoSigla', label: 'UC' },
    { campo: 'status', label: 'Status', tipo: 'status' },
  ],
  campos: [
    { nome: 'sigla', label: 'Sigla', tipo: 'texto', obrigatorio: true, maxLength: 20 },
    { nome: 'nome', label: 'Nome', tipo: 'texto', obrigatorio: true, maxLength: 120 },
    {
      nome: 'tipo',
      label: 'Tipo',
      tipo: 'selecao',
      obrigatorio: true,
      opcoes: TIPOS_PONTO,
    },
    { nome: 'descricao', label: 'Descrição', tipo: 'texto', maxLength: 500 },
    { nome: 'capacidade.valor', label: 'Capacidade máxima', tipo: 'numero', obrigatorio: true },
    {
      nome: 'capacidade.unidade',
      label: 'Unidade da capacidade',
      tipo: 'selecao',
      obrigatorio: true,
      opcoes: [
        { valor: 'PESSOAS', label: 'Pessoas' },
        { valor: 'HECTARES', label: 'Hectares' },
      ],
    },
    { nome: 'coordenadas.latitude', label: 'Latitude (-90 a 90)', tipo: 'numero', obrigatorio: true },
    { nome: 'coordenadas.longitude', label: 'Longitude (-180 a 180)', tipo: 'numero', obrigatorio: true },
    // RN16: obrigatorios so para torre de observacao e posto de fiscalizacao (quem confere e o back)
    { nome: 'equipamento.tipo', label: 'Equipamento (torre e posto)', tipo: 'selecao', opcoes: TIPOS_EQUIPAMENTO },
    { nome: 'equipamento.descricao', label: 'Descrição do equipamento', tipo: 'texto', maxLength: 255 },
    { nome: 'software.nome', label: 'Software (torre e posto)', tipo: 'texto', maxLength: 120 },
    { nome: 'software.urlDownload', label: 'URL de download (http ou https)', tipo: 'texto', maxLength: 500 },
    { nome: 'software.tipoLicenca', label: 'Tipo de licença', tipo: 'selecao', opcoes: TIPOS_LICENCA },
    { nome: 'software.objetivo', label: 'Objetivo de uso', tipo: 'texto', maxLength: 500 },
    { nome: 'software.especies', label: 'Espécies ou atividades (separe por vírgula)', tipo: 'texto', maxLength: 500 },
  ],
  filtros: [
    { campo: 'sigla', label: 'Sigla' },
    { campo: 'nome', label: 'Nome' },
    { campo: 'tipo', label: 'Tipo', tipo: 'selecao', opcoes: TIPOS_PONTO }, // RF38
    { campo: 'status', label: 'Status', tipo: 'status' },
  ],
  // RF36
  motivosInativacao: MOTIVOS_INATIVACAO_PONTO,
  paraTela: pontoParaTela,
  paraEnvio: pontoParaEnvio,
};