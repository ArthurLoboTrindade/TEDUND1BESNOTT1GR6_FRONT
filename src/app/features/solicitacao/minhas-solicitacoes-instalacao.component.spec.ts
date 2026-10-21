import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { MensagemService } from '../../shared/ui/mensagem.service';
import { MinhasSolicitacoesInstalacaoComponent } from './minhas-solicitacoes-instalacao.component';
import { SolicitacaoInstalacaoService } from './solicitacao-instalacao.service';

const BASE = {
  pontoId: 1, pontoSigla: 'TR-01', pontoNome: 'Trilha', solicitanteId: 3, solicitanteNome: 'Usuario',
  equipamentos: ['CAMERA', 'SENSOR'], justificativa: null, dataSolicitacao: '2026-10-21T20:00:00', dataInstalacao: null,
  softwares: [{ nome: 'FaunaCam', urlDownload: 'https://x.org', tipoLicenca: 'SOFTWARE_LIVRE', objetivo: null }],
};

function abrir(lista: unknown[]) {
  TestBed.configureTestingModule({
    imports: [MinhasSolicitacoesInstalacaoComponent],
    providers: [
      { provide: SolicitacaoInstalacaoService, useValue: { listar: vi.fn(() => of(lista)) } },
      { provide: MatDialog, useValue: { open: vi.fn() } },
      { provide: MensagemService, useValue: { sucesso: vi.fn() } },
    ],
  });
  const fixture = TestBed.createComponent(MinhasSolicitacoesInstalacaoComponent);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('MinhasSolicitacoesInstalacaoComponent', () => {
  it('lista com equipamentos em portugues e so o pendente tem editar e cancelar (RN19)', () => {
    const tela = abrir([{ ...BASE, id: 1, status: 'PENDENTE' }, { ...BASE, id: 2, status: 'CANCELADA' }]);
    expect(tela.querySelectorAll('tr.linha').length).toBe(2);
    expect(tela.textContent).toContain('Câmera, Sensor');
    expect(tela.textContent).toContain('FaunaCam');
    expect(tela.querySelectorAll('button.editar').length).toBe(1);
    expect(tela.querySelectorAll('button.cancelar').length).toBe(1);
  });

  it('sem pedidos: mostra o aviso', () => {
    const tela = abrir([]);
    expect(tela.textContent).toContain('Você ainda não fez nenhuma solicitação de instalação.');
  });
});