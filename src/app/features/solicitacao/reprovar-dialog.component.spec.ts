import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { describe, expect, it, vi } from 'vitest';
import { ReprovarDialogComponent } from './reprovar-dialog.component';

function abrir() {
  TestBed.configureTestingModule({
    imports: [ReprovarDialogComponent],
    providers: [
      { provide: MAT_DIALOG_DATA, useValue: { resumo: 'TR-01 para Usuario' } },
      { provide: MatDialogRef, useValue: { close: vi.fn() } },
    ],
  });
  const fixture = TestBed.createComponent(ReprovarDialogComponent);
  fixture.detectChanges();
  return fixture;
}

describe('ReprovarDialogComponent', () => {
  it('RN14: sem justificativa (ou so espacos) o botao Reprovar fica desabilitado', async () => {
    const fixture = abrir();
    await fixture.whenStable();
    const tela = fixture.nativeElement as HTMLElement;
    const botao = tela.querySelector('button.confirmar') as HTMLButtonElement;
    const campo = tela.querySelector('textarea') as HTMLTextAreaElement;

    async function digitar(texto: string): Promise<void> {
      campo.value = texto;
      campo.dispatchEvent(new Event('input')); // como o usuario digitando: o ngModel atualiza e a tela redesenha
      fixture.detectChanges();
      await fixture.whenStable();
    }

    expect(botao.disabled).toBe(true);
    await digitar('   ');
    expect(botao.disabled).toBe(true);
    await digitar('Ponto em manutencao');
    expect(botao.disabled).toBe(false);
  });
});