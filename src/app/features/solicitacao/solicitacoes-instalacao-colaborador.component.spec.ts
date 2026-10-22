import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { MensagemService } from '../../shared/ui/mensagem.service';
import { SolicitacaoInstalacaoService } from './solicitacao-instalacao.service';
import { SolicitacoesInstalacaoColaboradorComponent } from './solicitacoes-instalacao-colaborador.component';

const BASE = {
  pontoId: 1, pontoSigla: 'TR-01', pontoNome: 'Trilha', solicitanteId: 3, solicitanteNome: 'Usuario de teste',
  equipamentos: ['CAMERA'], justificativa: null, dataSolicitacao: '2026-10-21T20:00:00', dataInstalacao: null,
  softwares: [{ nome: 'FaunaCam', urlDownload: 'https://x.org', tipoLicenca: 'SOFTWARE_LIVRE', objetivo: null }],
};
const PENDENTE = { ...BASE, id: 1, status: 'PENDENTE' };
const APROVADA = { ...BASE, id: 2, status: 'APROVADA' };

function abrir(respostaDoDialogo: unknown) {
  const servico = {
    pendentes: vi.fn(() => of([PENDENTE])),
    aprovadas: vi.fn(() => of([APROVADA])),
    aprovar: vi.fn(() => of(undefined)),
    reprovar: vi.fn(() => of(undefined)),
    concluir: vi.fn(() => of(undefined)),
  };
  const dialog = { open: vi.fn(() => ({ afterClosed: () => of(respostaDoDialogo) })) };
  TestBed.configureTestingModule({
    imports: [SolicitacoesInstalacaoColaboradorComponent],
    providers: [
      { provide: SolicitacaoInstalacaoService, useValue: servico },
      { provide: MatDialog, useValue: dialog },
      { provide: MensagemService, useValue: { sucesso: vi.fn() } },
    ],
  });
  const fixture = TestBed.createComponent(SolicitacoesInstalacaoColaboradorComponent);
  fixture.detectChanges();
  return { fixture, servico };
}

describe('SolicitacoesInstalacaoColaboradorComponent', () => {
  it('mostra as pendentes e as aprovadas, com equipamentos em portugues (RF42, RF44)', () => {
    const { fixture } = abrir(true);
    const tela = fixture.nativeElement as HTMLElement;
    expect(tela.querySelectorAll('tr.pendente').length).toBe(1);
    expect(tela.querySelectorAll('tr.aprovada').length).toBe(1);
    expect(tela.textContent).toContain('Câmera');
    expect(tela.textContent).toContain('FaunaCam');
  });

  it('aprovar: so chama o back depois de confirmar (RF43)', () => {
    const { fixture, servico } = abrir(true);
    fixture.componentInstance['aprovar'](PENDENTE as never);
    expect(servico.aprovar).toHaveBeenCalledWith(1);
  });

  it('reprovar: envia a justificativa digitada no dialogo (RF45)', () => {
    const { fixture, servico } = abrir('Ponto em manutencao');
    fixture.componentInstance['reprovar'](PENDENTE as never);
    expect(servico.reprovar).toHaveBeenCalledWith(1, 'Ponto em manutencao');
  });

  it('concluir: envia as especies informadas no dialogo (RF44)', () => {
    const { fixture, servico } = abrir([['Arara-azul']]);
    fixture.componentInstance['concluir'](APROVADA as never);
    expect(servico.concluir).toHaveBeenCalledWith(2, [['Arara-azul']]);
  });
});