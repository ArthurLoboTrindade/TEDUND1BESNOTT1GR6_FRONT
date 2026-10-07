   import { EntidadeBase } from '../../../core/models/entidade-base.model';

   // ERS C.5: herda EntidadeBase. QA-10: dominio mantido pelo administrador.
   export interface TipoManejo extends EntidadeBase {
     nome: string;
     descricao?: string;
   }