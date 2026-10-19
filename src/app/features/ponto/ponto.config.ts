import { CrudConfig } from '../../shared/crud/campo-config.model';
import { PontoMonitoramento } from './ponto.model';

// Tela do ponto sobre a base generica (RF32 a RF38).
// Cadastro e edicao por aqui servem para trilha e viveiro. Torre e posto exigem
// equipamentos e softwares (RN16): o back recusa com 422 e a mensagem aparece no rodape.
// PENDENTE: formulario proprio com equipamentos e softwares; campo da UC (RN06) quando ela existir.
export const PONTO_CONFIG: CrudConfig<PontoMonitoramento> = {
  titulo: 'Pontos de monitoramento',
  endpoint: '/api/pontos',
  colunas: [
    { campo: 'sigla', label: 'Sigla' },
    { campo: 'nome', label: 'Nome' },
    { campo: 'tipo', label: 'Tipo' },
    { campo: 'disponibilidade', label: 'Disponibilidade' },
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
      opcoes: [
        { valor: 'TRILHA_PESQUISA', label: 'Trilha de pesquisa' },
        { valor: 'VIVEIRO_FLORESTAL', label: 'Viveiro florestal' },
        { valor: 'TORRE_OBSERVACAO', label: 'Torre de observação' },
        { valor: 'POSTO_FISCALIZACAO', label: 'Posto de fiscalização' },
      ],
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
  ],
  filtros: [
    { campo: 'sigla', label: 'Sigla' },
    { campo: 'nome', label: 'Nome' },
    { campo: 'status', label: 'Status', tipo: 'status' },
  ],
  // RF36
  motivosInativacao: [
    { valor: 'MANUTENCAO', label: 'Manutenção' },
    { valor: 'AREA_EMBARGADA', label: 'Área embargada' },
    { valor: 'RECUPERACAO_AMBIENTAL', label: 'Recuperação ambiental' },
    { valor: 'OUTRO', label: 'Outro' },
  ],
};