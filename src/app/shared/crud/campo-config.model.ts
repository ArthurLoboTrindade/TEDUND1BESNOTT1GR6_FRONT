   import { Type } from '@angular/core';
   import { EntidadeBase } from '../../core/models/entidade-base.model';

   export type TipoColuna = 'texto' | 'status' | 'data';

   export interface ColunaConfig {
     campo: string; 
     label: string;
     tipo?: TipoColuna; 
   }

   export type TipoCampo =
     | 'texto'
     | 'email'
     | 'telefone'
     | 'data'
     | 'numero'
     | 'selecao'
     | 'selecao-multipla'
     | 'senha'
     | 'hora'; // HH:mm (input type=time)

   export interface OpcaoCampo {
     valor: string | number;
     label: string;
     inativa?: boolean; 
   }

   export interface OrigemOpcoes{
    endpoint: string;
    label: string;
   }

   export interface CampoConfig {
     nome: string; 
     label: string;
     tipo: TipoCampo;
     obrigatorio?: boolean;
     maxLength?: number;
     minLength?: number;
     /** So aparece no cadastro (ex.: senha inicial); na edicao some e nao vai ao back. */
     somenteNoCadastro?: boolean;
     opcoes?: OpcaoCampo[];
     opcoesDe?: OrigemOpcoes; 
   }

   export interface FiltroConfig {
     campo: string;
     label: string;
     /** Opcoes fixas do filtro de selecao (ex.: tipo do ponto); sem elas, vem do back por opcoesDe. */
     opcoes?: OpcaoCampo[];
     tipo?: 'texto' | 'status' | 'selecao'; 
     opcoesDe?: OrigemOpcoes;
   }

   /** Botao extra em cada linha da tabela: abre o componente num dialogo com { item } (ex.: Historico do fiscal). */
   export interface AcaoExtraConfig {
     rotulo: string;
     componente: Type<unknown>;
     largura?: string;
   }

   export interface CrudConfig<T extends EntidadeBase> {
     titulo: string;
     endpoint: string;
     colunas: ColunaConfig[];
     campos: CampoConfig[];
     filtros?: FiltroConfig[];
     acoesExtras?: AcaoExtraConfig[];
     motivosInativacao?: OpcaoCampo[]; 
     inativacaoComDescricao?:boolean;
     /** Opcional: adapta o item ao formulario na edicao (ex.: listas viram campos planos). */
     paraTela?(item: T): object;
     /** Opcional: adapta o valor do formulario antes de enviar; na edicao recebe o item original. */
     paraEnvio?(valor: Record<string, unknown>, original: T | null): Record<string, unknown>;
     _entidade?: T; 
   }