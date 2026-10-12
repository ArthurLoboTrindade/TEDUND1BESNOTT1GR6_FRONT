/** Perfis do back (enum Perfil). O AuthService recebe em /api/auth/me. */
export type Perfil = 'ADMINISTRADOR' | 'COLABORADOR' | 'USUARIO';

export interface ItemMenu {
  rotulo: string;
  rota: string;
  icone: string; // nome do icone no Material Symbols
  grupo: string;
  perfis: Perfil[];
}

export interface GrupoMenu {
  grupo: string;
  itens: ItemMenu[];
}

// Caminhos das telas que ainda nao existem sao PROPOSTAS; ajustar com quem fizer cada tela.
export const MENU: ItemMenu[] = [
  { grupo: 'Cadastros', rotulo: 'Órgãos gestores', rota: 'cadastro/orgaos-gestores', icone: 'account_balance', perfis: ['ADMINISTRADOR'] },
  { grupo: 'Cadastros', rotulo: 'Coordenadorias', rota: 'cadastro/coordenadorias', icone: 'groups', perfis: ['ADMINISTRADOR'] },
  { grupo: 'Cadastros', rotulo: 'Unidades de conservação', rota: 'cadastro/unidades-conservacao', icone: 'forest', perfis: ['ADMINISTRADOR'] },
  { grupo: 'Cadastros', rotulo: 'Áreas de manejo', rota: 'cadastro/areas-manejo', icone: 'map', perfis: ['ADMINISTRADOR'] },
  { grupo: 'Cadastros', rotulo: 'Tipos de manejo', rota: 'cadastro/tipos-manejo', icone: 'category', perfis: ['ADMINISTRADOR'] },
  { grupo: 'Acesso', rotulo: 'Fiscais', rota: 'acesso/fiscais', icone: 'badge', perfis: ['ADMINISTRADOR'] },
  { grupo: 'Acesso', rotulo: 'Usuários', rota: 'acesso/usuarios', icone: 'manage_accounts', perfis: ['ADMINISTRADOR'] },
  { grupo: 'Acesso', rotulo: 'Auditoria', rota: 'auditoria', icone: 'history', perfis: ['ADMINISTRADOR'] },
  { grupo: 'Monitoramento', rotulo: 'Pontos de monitoramento', rota: 'pontos', icone: 'location_on', perfis: ['COLABORADOR'] },
  { grupo: 'Monitoramento', rotulo: 'Solicitações de uso', rota: 'solicitacoes/uso', icone: 'event_available', perfis: ['COLABORADOR'] },
  { grupo: 'Monitoramento', rotulo: 'Solicitações de instalação', rota: 'solicitacoes/instalacao', icone: 'construction', perfis: ['COLABORADOR'] },
  { grupo: 'Minhas solicitações', rotulo: 'Uso de pontos', rota: 'minhas-solicitacoes/uso', icone: 'event_note', perfis: ['USUARIO'] },
  { grupo: 'Minhas solicitações', rotulo: 'Instalações', rota: 'minhas-solicitacoes/instalacao', icone: 'add_location', perfis: ['USUARIO'] },
  { grupo: 'Relatórios', rotulo: 'Relatórios', rota: 'relatorios', icone: 'summarize', perfis: ['ADMINISTRADOR', 'COLABORADOR', 'USUARIO'] },
];

/** RF03 e RNF25: so os itens dos perfis do usuario. RF04: perfis acumulam (vale a uniao). */
export function itensDoMenu(perfis: readonly Perfil[]): ItemMenu[] {
  return MENU.filter((item) => item.perfis.some((perfil) => perfis.includes(perfil)));
}

/** Itens agrupados, na ordem em que os grupos aparecem no MENU. */
export function gruposDoMenu(perfis: readonly Perfil[]): GrupoMenu[] {
  const grupos: GrupoMenu[] = [];
  for (const item of itensDoMenu(perfis)) {
    let grupo = grupos.find((g) => g.grupo === item.grupo);
    if (!grupo) {
      grupo = { grupo: item.grupo, itens: [] };
      grupos.push(grupo);
    }
    grupo.itens.push(item);
  }
  return grupos;
}