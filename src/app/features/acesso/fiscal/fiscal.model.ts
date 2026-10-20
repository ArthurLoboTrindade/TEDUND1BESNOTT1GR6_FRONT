import { EntidadeBase } from '../../../core/models/entidade-base.model';

// Espelho do FiscalRequest/FiscalResponse do back (/api/fiscais, BACK #33).
// RF21: o fiscal cria junto um usuario com perfil COLABORADOR; o e-mail vira o login.
export interface Fiscal extends EntidadeBase {
  matricula: string;
  nome: string;
  email: string;
  telefone?: string;
  unidadeConservacaoId?: number | null; // RN05: obrigatoria quando a UC existir no back
  usuarioId?: number;
  senhaInicial?: string; // so no cadastro; o back nunca devolve
}