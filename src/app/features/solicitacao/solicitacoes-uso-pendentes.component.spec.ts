import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { MensagemService } from '../../shared/ui/mensagem.service';
import { SolicitacaoUsoService } from './solicitacao-uso.service';
import { SolicitacoesUsoPendentesComponent } from './solicitacoes-uso-pendentes.component';

const PENDENTE = {
  id: 1, pontoId: 1, pontoSigla: 'TR-01', pontoNome: 'Trilha', solicitanteId: 3, solicitanteNome: 'Usuario de teste',
  dataUso: '2026-10-21', horaInicio: '08:00:00', horaFim: '10:00:00', status: 'PENDENTE', justificativa: null,
  dataSolicitacao: '2026-10-20T22:00:00',
};

function abrir(resposta: unknown) {
  const servico = {
    pendentes: vi.fn(() => of([PENDENTE])),
    aprovar: vi.fn(() => of(undefined)),
    reprovar: vi.fn(() => of(undefined)),
  };
  const dialog = { open: vi.fn(() => ({ afterClosed: () => of(resposta) })) };
  TestBed.configureTestingModule({
    imports: [SolicitacoesUsoPendentesComponent],
    providers: [
      { provide: SolicitacaoUsoService, useValue: servico },
      { provide: MatDialog, useValue: dialog },
      { provide: MensagemService, useValue: { sucesso: vi.fn() } },
    ],
  });
  const fixture = TestBed.createComponent(SolicitacoesUsoPendentesComponent);
  fixture.detectChanges();
  return { fixture, servico };
}

describe('SolicitacoesUsoPendentesComponent', () => {
  it('lista os pendentes com o nome do solicitante (RF39)', () => {
    const { fixture } = abrir(true);
    const tela = fixture.nativeElement as HTMLElement;
    expect(tela.querySelectorAll('tr.linha').length).toBe(1);
    expect(tela.textContent).toContain('Usuario de teste');
  });

  it('aprovar: so chama o back depois de confirmar (RF40)', () => {
    const { fixture, servico } = abrir(true);
    fixture.componentInstance['aprovar'](PENDENTE as never);
    expect(servico.aprovar).toHaveBeenCalledWith(1);
  });

  it('reprovar: envia a justificativa digitada no dialogo (RF41)', () => {
    const { fixture, servico } = abrir('Ponto em manutencao');
    fixture.componentInstance['reprovar'](PENDENTE as never);
    expect(servico.reprovar).toHaveBeenCalledWith(1, 'Ponto em manutencao');
  });
});