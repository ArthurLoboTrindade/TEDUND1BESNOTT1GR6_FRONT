import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { Subject, throwError } from 'rxjs';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { AuthService } from '../core/auth/auth.service';
import { MensagemService } from '../shared/ui/mensagem.service';
import { TrocarSenhaDialogComponent } from './trocar-senha-dialog.component';

describe('TrocarSenhaDialogComponent', () => {
  const auth = { trocarSenha: vi.fn() };
  const mensagem = { sucesso: vi.fn(), erro: vi.fn() };
  const ref = { close: vi.fn() };
  let fixture: ComponentFixture<TrocarSenhaDialogComponent>;

  beforeEach(() => {
    auth.trocarSenha.mockReset();
    mensagem.sucesso.mockClear();
    ref.close.mockClear();
    TestBed.configureTestingModule({
      imports: [TrocarSenhaDialogComponent],
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: MensagemService, useValue: mensagem },
        { provide: MatDialogRef, useValue: ref },
      ],
    });
    fixture = TestBed.createComponent(TrocarSenhaDialogComponent);
    fixture.detectChanges();
  });

  function preencher(senhaAtual: string, novaSenha: string, confirmacao: string): void {
    const campos = fixture.nativeElement.querySelectorAll('input') as NodeListOf<HTMLInputElement>;
    [senhaAtual, novaSenha, confirmacao].forEach((valor, i) => {
      campos[i].value = valor;
      campos[i].dispatchEvent(new Event('input'));
    });
    fixture.detectChanges();
  }

  function botaoSalvar(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('button[type="submit"]');
  }

  function enviar(): void {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  it('confirmacao diferente: avisa, trava o Salvar e nao envia', () => {
    preencher('Antiga@2026', 'Nova@2026', 'Outra@2026');

    expect(fixture.nativeElement.textContent).toContain('não confere');
    expect(botaoSalvar().disabled).toBe(true);
    enviar();
    expect(auth.trocarSenha).not.toHaveBeenCalled();
  });

  it('nova senha curta: trava o Salvar e nao envia', () => {
    preencher('Antiga@2026', '1234567', '1234567');

    expect(botaoSalvar().disabled).toBe(true);
    enviar();
    expect(auth.trocarSenha).not.toHaveBeenCalled();
  });

  it('dados validos: envia, avisa "Senha alterada." e fecha com true', () => {
    const resposta = new Subject<void>();
    auth.trocarSenha.mockReturnValue(resposta);
    preencher('Antiga@2026', 'Nova@2026', 'Nova@2026');

    botaoSalvar().click();
    fixture.detectChanges();
    expect(auth.trocarSenha).toHaveBeenCalledWith('Antiga@2026', 'Nova@2026');
    expect(botaoSalvar().disabled).toBe(true);
    expect(botaoSalvar().textContent).toContain('Salvando');

    resposta.next();
    resposta.complete();
    expect(mensagem.sucesso).toHaveBeenCalledWith('Senha alterada.');
    expect(ref.close).toHaveBeenCalledWith(true);
  });

  it('erro do back (ex.: 422 senha atual incorreta): continua aberto e libera o botao', () => {
    auth.trocarSenha.mockReturnValue(throwError(() => new Error('422')));
    preencher('errada', 'Nova@2026', 'Nova@2026');

    botaoSalvar().click();
    fixture.detectChanges();

    expect(ref.close).not.toHaveBeenCalled();
    expect(mensagem.sucesso).not.toHaveBeenCalled();
    expect(botaoSalvar().disabled).toBe(false);
  });
});