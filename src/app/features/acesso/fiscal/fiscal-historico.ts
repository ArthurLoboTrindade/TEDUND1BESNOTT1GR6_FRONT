import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { OpcaoCampo } from '../../../shared/crud/campo-config.model';

// RF23: motivos da inativacao do fiscal (usados no formulario de inativar e no historico).
export const MOTIVOS_INATIVACAO_FISCAL: OpcaoCampo[] = [
  { valor: 'AFASTAMENTO', label: 'Afastamento' },
  { valor: 'DESLIGAMENTO', label: 'Desligamento' },
  { valor: 'SUSPENSAO_CONTRATUAL', label: 'Suspensão contratual' },
  { valor: 'OUTRO', label: 'Outro' },
];

type Status = 'ATIVO' | 'INATIVO';

/** RF25: GET /api/fiscais/{id}/historico (ACESSO-004). registradoPor e so o id do usuario: nao e exibido. */
export interface HistoricoStatusFiscal {
  id: number;
  statusAnterior: Status | null;
  statusNovo: Status;
  motivo: string | null;
  descricao: string | null;
  data: string;
  registradoPor: number | null;
}

@Injectable({ providedIn: 'root' })
export class FiscalHistoricoService {
  private readonly http = inject(HttpClient);

  listar(fiscalId: number): Observable<HistoricoStatusFiscal[]> {
    return this.http.get<HistoricoStatusFiscal[]>(`/api/fiscais/${fiscalId}/historico`);
  }
}

export function rotuloStatus(status: Status | null): string {
  if (status === 'ATIVO') {
    return 'Ativo';
  }
  return status === 'INATIVO' ? 'Inativo' : '—';
}

export function rotuloMotivo(motivo: string | null): string {
  if (!motivo) {
    return '—';
  }
  return MOTIVOS_INATIVACAO_FISCAL.find((m) => m.valor === motivo)?.label ?? motivo;
}