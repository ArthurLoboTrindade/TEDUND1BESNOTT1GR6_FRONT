   export type StatusCadastro = 'ATIVO' | 'INATIVO';

   export interface EntidadeBase {
     id: number;
     dataCadastro: string;
     status: StatusCadastro;
   }