import { CrudConfig } from '../../../shared/crud/campo-config.model';
import { OrgaoGestor } from './orgao-gestor.model';

// Ligada ao back real (/api/orgaos-gestores, BACK #37); nomes conferidos com o OrgaoGestorRequest/Response.
// Filtros que o back aceita: sigla, nome e status.
// Excluir: so sem vinculos (RF11); quem recusa e o back.
// RF07, RF09 a RF12. Coordenadorias (RF08): no back sao aninhadas (/api/orgaos-gestores/{id}/coordenadorias); tela propria depois.
export const ORGAO_GESTOR_CONFIG: CrudConfig<OrgaoGestor> = {
  titulo: 'Órgãos ambientais gestores',
  endpoint: '/api/orgaos-gestores',
  colunas: [
    { campo: 'sigla', label: 'Sigla' },
    { campo: 'nome', label: 'Nome' },
    { campo: 'status', label: 'Status', tipo: 'status' },
  ],
  campos: [
    { nome: 'sigla', label: 'Sigla', tipo: 'texto', obrigatorio: true, maxLength: 20 },
    { nome: 'nome', label: 'Nome', tipo: 'texto', obrigatorio: true, maxLength: 150 },
    { nome: 'contato.email', label: 'E-mail central', tipo: 'email', maxLength: 120 },
    { nome: 'contato.telefone', label: 'Telefone central', tipo: 'telefone' },
    { nome: 'diretorGeral.nome', label: 'Diretor-geral - nome', tipo: 'texto', obrigatorio: true, maxLength: 150 },
    { nome: 'diretorGeral.cargo', label: 'Diretor-geral - cargo', tipo: 'texto', maxLength: 100 },
    { nome: 'diretorGeral.email', label: 'Diretor-geral - e-mail', tipo: 'email', maxLength: 120 },
    { nome: 'diretorGeral.telefone', label: 'Diretor-geral - telefone', tipo: 'telefone' },
  ],
  filtros: [
    { campo: 'sigla', label: 'Sigla' },
    { campo: 'nome', label: 'Nome' },
    { campo: 'status', label: 'Status', tipo: 'status' },
  ],
};