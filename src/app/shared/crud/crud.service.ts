   import { HttpClient, HttpParams } from '@angular/common/http';
   import { inject, Injectable } from '@angular/core';
   import { Observable } from 'rxjs';
   import { EntidadeBase } from '../../core/models/entidade-base.model';
   import { Pagina } from '../../core/models/page.model';

   export const TAMANHO_PAGINA_PADRAO = 20; // RNF29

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