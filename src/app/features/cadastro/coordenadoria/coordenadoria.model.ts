// Coordenadoria: setor de um OAG (RF08). No back ela e parte do OAG (composicao):
// /api/orgaos-gestores/{oagId}/coordenadorias, lista sem paginacao e sem inativar.
export interface Nomeado {
  nome: string;
  cargo?: string | null;
  email?: string | null;
  telefone?: string | null;
}

export interface Coordenadoria {
  id: number;
  oagId: number;
  nome: string;
  nomeado?: Nomeado | null;
}