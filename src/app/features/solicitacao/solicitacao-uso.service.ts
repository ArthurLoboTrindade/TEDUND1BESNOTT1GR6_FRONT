import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SolicitacaoUso } from './solicitacao-uso.model';

export const URL_SOLICITACOES_USO = '/api/solicitacoes-uso';

/** Usuario: as proprias solicitacoes (RN18). Colaborador: as pendentes, para aprovar ou reprovar. */
@Injectable({ providedIn: 'root' })
export class SolicitacaoUsoService {
  private readonly http = inject(HttpClient);

  listar(): Observable<SolicitacaoUso[]> {
    return this.http.get<SolicitacaoUso[]>(URL_SOLICITACOES_USO);
  }

  criar(dados: object): Observable<SolicitacaoUso> {
    return this.http.post<SolicitacaoUso>(URL_SOLICITACOES_USO, dados);
  }

  editar(id: number, dados: object): Observable<SolicitacaoUso> {
    return this.http.put<SolicitacaoUso>(`${URL_SOLICITACOES_USO}/${id}`, dados);
  }

  cancelar(id: number): Observable<void> {
    return this.http.patch<void>(`${URL_SOLICITACOES_USO}/${id}/cancelar`, {});
  }

  /** RF51: o usuario confirma que terminou de usar; o ponto volta a DISPONIVEL. */
  confirmarLiberacao(id: number): Observable<void> {
    return this.http.patch<void>(`${URL_SOLICITACOES_USO}/${id}/confirmar-liberacao`, {});
  }

  /** RF39 (colaborador). */
  pendentes(): Observable<SolicitacaoUso[]> {
    return this.http.get<SolicitacaoUso[]>(`${URL_SOLICITACOES_USO}/pendentes`);
  }

  /** RF40: o back trava o ponto, confere RN11/RN12 e deixa o ponto INDISPONIVEL. */
  aprovar(id: number): Observable<void> {
    return this.http.patch<void>(`${URL_SOLICITACOES_USO}/${id}/aprovar`, {});
  }

  /** RF41 + RN14: justificativa obrigatoria. */
  reprovar(id: number, justificativa: string): Observable<void> {
    return this.http.patch<void>(`${URL_SOLICITACOES_USO}/${id}/reprovar`, { justificativa });
  }
}

/** 2026-10-21 → 21/10/2026 */
export function dataBr(iso: string | null | undefined): string {
  if (!iso) {
    return '—';
  }
  const [ano, mes, dia] = iso.slice(0, 10).split('-');
  return `${dia}/${mes}/${ano}`;
}

/** 08:00:00 e 10:00:00 → 08:00 às 10:00 */
export function faixaHorario(inicio: string, fim: string): string {
  return `${inicio.slice(0, 5)} às ${fim.slice(0, 5)}`;
}