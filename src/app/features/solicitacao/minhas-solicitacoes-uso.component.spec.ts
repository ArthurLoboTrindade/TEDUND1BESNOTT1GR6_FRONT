import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { MensagemService } from '../../shared/ui/mensagem.service';
import { MinhasSolicitacoesUsoComponent } from './minhas-solicitacoes-uso.component';
import { SolicitacaoUsoService } from './solicitacao-uso.service';

const BASE = {
  pontoId: 1, pontoSigla: 'TR-01', pontoNome: 'Trilha', solicitanteId: 3, solicitanteNome: 'Usuario',
  dataUso: '2026-10-21', horaInicio: '08:00:00', horaFim: '10:00:00', justificativa: null,
  dataSolicitacao: '2026-10-20T22:00:00',
};

function abrir(lista: unknown[]) {
  TestBed.configureTestingModule({
    imports: [MinhasSolicitacoesUsoComponent],
    providers: [
      { provide: SolicitacaoUsoService, useValue: { listar: vi.fn(() => of(lista)) } },
      { provide: MatDialog, useValue: { open: vi.fn() } },
      { provide: MensagemService, useValue: { sucesso: vi.fn() } },
    ],
  });
  const fixture = TestBed.createComponent(MinhasSolicitacoesUsoComponent);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('MinhasSolicitacoesUsoComponent', () => {
  it('lista os pedidos e so o pendente tem editar e cancelar (RN19)', () => {
    const tela = abrir([{ ...BASE, id: 1, status: 'PENDENTE' }, { ...BASE, id: 2, status: 'CANCELADA' }]);
    expect(tela.querySelectorAll('tr.linha').length).toBe(2);
    expect(tela.querySelectorAll('button.editar').length).toBe(1);
    expect(tela.querySelectorAll('button.cancelar').length).toBe(1);
    expect(tela.textContent).toContain('Pendente');
    expect(tela.textContent).toContain('Cancelada');
    expect(tela.textContent).toContain('21/10/2026');
    expect(tela.textContent).toContain('08:00 às 10:00');
  });

  it('aprovada: so aparece o botao de confirmar liberacao (RF51)', () => {
    const tela = abrir([{ ...BASE, id: 3, status: 'APROVADA' }]);
    expect(tela.querySelectorAll('button.liberar').length).toBe(1);
    expect(tela.querySelectorAll('button.editar').length).toBe(0);
  });

  it('sem pedidos: mostra o aviso', () => {
    const tela = abrir([]);
    expect(tela.textContent).toContain('Você ainda não fez nenhuma solicitação de uso.');
  });
});