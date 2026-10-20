import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Pagina } from '../../core/models/page.model';
import { FiltroAuditoria, LogAuditoria } from './auditoria.model';

export const URL_AUDITORIA = '/api/auditoria';
export const TAMANHO_PAGINA_AUDITORIA = 20; // RNF29

/** RF29: consulta dos logs com filtros por periodo, usuario, entidade e acao. */
@Injectable({ providedIn: 'root' })
export class AuditoriaService {
  private readonly http = inject(HttpClient);

  consultar(filtro: FiltroAuditoria, pagina = 0, tamanho = TAMANHO_PAGINA_AUDITORIA): Observable<Pagina<LogAuditoria>> {
    let params = new HttpParams().set('page', pagina).set('size', tamanho);
    for (const [campo, valor] of Object.entries(filtro)) {
      if (valor !== null && valor !== undefined && String(valor).trim() !== '') {
        params = params.set(campo, String(valor).trim());
      }
    }
    return this.http.get<Pagina<LogAuditoria>>(URL_AUDITORIA, { params });
  }
}

/** Valores anterior/novo (JSON) numa linha: "campo: valor; campo: valor". */
export function resumirValores(valores: Record<string, unknown> | null | undefined): string {
  if (!valores) {
    return '—';
  }
  const partes = Object.entries(valores).map(([campo, valor]) => {
    if (valor === null || valor === undefined) {
      return `${campo}: —`;
    }
    return `${campo}: ${typeof valor === 'object' ? JSON.stringify(valor) : String(valor)}`;
  });
  return partes.length ? partes.join('; ') : '—';
}