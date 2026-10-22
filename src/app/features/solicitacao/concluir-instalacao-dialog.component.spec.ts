import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { describe, expect, it, vi } from 'vitest';
import { ConcluirInstalacaoDialogComponent } from './concluir-instalacao-dialog.component';

function software(nome: string) {
  return { nome, urlDownload: 'https://x.org', tipoLicenca: 'SOFTWARE_LIVRE', objetivo: null };
}

function abrir(softwares: unknown[]) {
  const ref = { close: vi.fn() };
  TestBed.configureTestingModule({
    imports: [ConcluirInstalacaoDialogComponent],
    providers: [
      { provide: MAT_DIALOG_DATA, useValue: { solicitacao: { id: 2, pontoSigla: 'TR-01', equipamentos: ['CAMERA'], softwares } } },
      { provide: MatDialogRef, useValue: ref },
    ],
  });
  const fixture = TestBed.createComponent(ConcluirInstalacaoDialogComponent);
  fixture.detectChanges();
  return { fixture, ref };
}

describe('ConcluirInstalacaoDialogComponent', () => {
  it('RF44: exige as especies de cada software e fecha com uma lista por software, na ordem', async () => {
    const { fixture, ref } = abrir([software('FaunaCam'), software('ClimaLog')]);
    await fixture.whenStable();
    const tela = fixture.nativeElement as HTMLElement;
    const botao = tela.querySelector('button.confirmar') as HTMLButtonElement;
    const campos = tela.querySelectorAll('input');
    expect(campos.length).toBe(2);

    async function digitar(indice: number, texto: string): Promise<void> {
      const campo = campos[indice] as HTMLInputElement;
      campo.value = texto;
      campo.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      await fixture.whenStable();
    }

    expect(botao.disabled).toBe(true);
    await digitar(0, 'Arara-azul, Tucano');
    expect(botao.disabled).toBe(true);
    await digitar(1, ' , Umidade ');
    expect(botao.disabled).toBe(false);

    botao.click();
    expect(ref.close).toHaveBeenCalledWith([['Arara-azul', 'Tucano'], ['Umidade']]);
  });

  it('sem software: so confirma e fecha com a lista vazia', async () => {
    const { fixture, ref } = abrir([]);
    await fixture.whenStable();
    const botao = (fixture.nativeElement as HTMLElement).querySelector('button.confirmar') as HTMLButtonElement;
    expect(botao.disabled).toBe(false);
    botao.click();
    expect(ref.close).toHaveBeenCalledWith([]);
  });
});