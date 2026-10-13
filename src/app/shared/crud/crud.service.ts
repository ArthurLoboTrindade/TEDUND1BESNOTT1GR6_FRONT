   import { HttpClient, HttpParams } from '@angular/common/http';
   import { inject, Injectable } from '@angular/core';
   import { map, Observable } from 'rxjs';
   import { EntidadeBase } from '../../core/models/entidade-base.model';
   import { Pagina } from '../../core/models/page.model';
   import { OpcaoCampo, OrigemOpcoes } from './campo-config.model';

   export const TAMANHO_PAGINA_PADRAO = 20; // RNF29
   export const TAMANHO_LISTA_OPCOES = 200; // PROVISORIO: OAG, UC e tipos sao poucos; rever com o PageResponse
   
   export type Filtros = Record<string, string | number | boolean | null | undefined>;

   export interface DadosInativacao {
     motivo?: string;
     descricao?: string; // RF23: fiscal exige motivo e descricao; RF36: ponto so motivo
   }

   // Endpoints PROVISORIOS, propostos a Eduarda e Yasmin em 04/10 (BaseController).
   @Injectable({ providedIn: 'root' })
   export class CrudService {
     private readonly http = inject(HttpClient);

     listar<T extends EntidadeBase>(
       endpoint: string,
       pagina = 0,
       tamanho = TAMANHO_PAGINA_PADRAO,
       filtros: Filtros = {},
     ): Observable<Pagina<T>> {
       let params = new HttpParams().set('page', pagina).set('size', tamanho);
       for (const [campo, valor] of Object.entries(filtros)) {
         if (valor !== null && valor !== undefined && valor !== '') {
           params = params.set(campo, valor);
         }
       }
       return this.http.get<Pagina<T>>(endpoint, { params });
     }

     
     /** Lista do back convertida em opcoes de selecao; inativas vem marcadas (RN20). */
     opcoes(origem: OrigemOpcoes): Observable<OpcaoCampo[]> {
       return this.listar<EntidadeBase>(origem.endpoint, 0, TAMANHO_LISTA_OPCOES).pipe(
         map((pagina) =>
           pagina.conteudo.map((item) => ({
             valor: item.id,
             label: String((item as unknown as Record<string, unknown>)[origem.label] ?? item.id),
             inativa: item.status === 'INATIVO',
           })),
         ),
       );
     }

     buscar<T extends EntidadeBase>(endpoint: string, id: number): Observable<T> {
       return this.http.get<T>(`${endpoint}/${id}`);
     }

     criar<T extends EntidadeBase>(endpoint: string, dados: object): Observable<T> {
       return this.http.post<T>(endpoint, dados);
     }

     atualizar<T extends EntidadeBase>(endpoint: string, id: number, dados: object): Observable<T> {
       return this.http.put<T>(`${endpoint}/${id}`, dados);
     }

     inativar(endpoint: string, id: number, dados: DadosInativacao = {}): Observable<void> {
     return this.http.patch<void>(`${endpoint}/${id}/inativar`, dados);
   }

     reativar(endpoint: string, id: number): Observable<void> {
       return this.http.patch<void>(`${endpoint}/${id}/reativar`, {});
     }

     excluir(endpoint: string, id: number): Observable<void> {
       return this.http.delete<void>(`${endpoint}/${id}`);
     }
   }