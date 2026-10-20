import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Coordenadoria } from './coordenadoria.model';

export const URL_ORGAOS_GESTORES = '/api/orgaos-gestores';

/** RF08: as coordenadorias ficam dentro do OAG; por isso nao usam o CrudService generico. */
@Injectable({ providedIn: 'root' })
export class CoordenadoriaService {
  private readonly http = inject(HttpClient);

  private url(oagId: number, id?: number): string {
    const base = `${URL_ORGAOS_GESTORES}/${oagId}/coordenadorias`;
    return id === undefined ? base : `${base}/${id}`;
  }

  listar(oagId: number): Observable<Coordenadoria[]> {
    return this.http.get<Coordenadoria[]>(this.url(oagId));
  }

  criar(oagId: number, dados: object): Observable<Coordenadoria> {
    return this.http.post<Coordenadoria>(this.url(oagId), dados);
  }

  atualizar(oagId: number, id: number, dados: object): Observable<Coordenadoria> {
    return this.http.put<Coordenadoria>(this.url(oagId, id), dados);
  }

  remover(oagId: number, id: number): Observable<void> {
    return this.http.delete<void>(this.url(oagId, id));
  }
}

/** O back exige o nome do nomeado quando ele vem; nomeado todo em branco vai como null. */
export function corpoDaCoordenadoria(valor: Record<string, unknown>): Record<string, unknown> {
  const nomeado = valor['nomeado'] as Record<string, unknown> | null | undefined;
  const vazio = !nomeado || Object.values(nomeado).every((v) => v === null || v === undefined || v === '');
  return { ...valor, nomeado: vazio ? null : nomeado };
}