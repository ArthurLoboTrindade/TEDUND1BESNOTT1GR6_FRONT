import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { FiscalHistoricoService } from './fiscal-historico';
import { HistoricoFiscalDialogComponent } from './historico-fiscal-dialog.component';

describe('FiscalHistoricoService', () => {
  it('listar: GET em /api/fiscais/{id}/historico', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const servico = TestBed.inject(FiscalHistoricoService);
    const backFalso = TestBed.inject(HttpTestingController);

    servico.listar(7).subscribe();
    const req = backFalso.expectOne('/api/fiscais/7/historico');
    expect(req.request.method).toBe('GET');
    req.flush([]);
    backFalso.verify();
  });
});

function abrir(lista: unknown[]) {
  TestBed.configureTestingModule({
    imports: [HistoricoFiscalDialogComponent],
    providers: [
      { provide: MAT_DIALOG_DATA, useValue: { item: { id: 7, nome: 'Fiscal Um' } } },
      { provide: MatDialogRef, useValue: { close: vi.fn() } },
      { provide: FiscalHistoricoService, useValue: { listar: vi.fn(() => of(lista)) } },
    ],
  });
  const fixture = TestBed.createComponent(HistoricoFiscalDialogComponent);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('HistoricoFiscalDialogComponent', () => {
  it('lista do mais recente para o mais antigo, com o motivo em portugues', () => {
    const tela = abrir([
      { id: 1, statusAnterior: 'ATIVO', statusNovo: 'INATIVO', motivo: 'SUSPENSAO_CONTRATUAL', descricao: 'Fim do contrato', data: '2026-10-20T10:00:00', registradoPor: 1 },
      { id: 2, statusAnterior: 'INATIVO', statusNovo: 'ATIVO', motivo: null, descricao: null, data: '2026-10-21T09:00:00', registradoPor: 1 },
    ]);
    const linhas = tela.querySelectorAll('tr.entrada');
    expect(linhas.length).toBe(2);
    expect(linhas[0].textContent).toContain('Inativo → Ativo');
    expect(linhas[1].textContent).toContain('Suspensão contratual');
    expect(linhas[1].textContent).toContain('Fim do contrato');
  });

  it('sem historico: mostra o aviso', () => {
    const tela = abrir([]);
    expect(tela.textContent).toContain('Nenhuma alteração de status registrada.');
  });
});