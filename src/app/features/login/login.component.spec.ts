import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi, expect, describe, it } from 'vitest';
import { AuthService } from '../../core/auth/auth.service';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  const auth = { login: vi.fn(), paginaInicial: () => '/minhas-solicitacoes/uso' };

  function abrir() {
    auth.login.mockReset();
    TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    });
    const fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const tela: HTMLElement = fixture.nativeElement;
    const preencher = (login: string, senha: string) => {
      const [campoLogin, campoSenha] = Array.from(tela.querySelectorAll('input'));
      campoLogin.value = login;
      campoLogin.dispatchEvent(new Event('input'));
      campoSenha.value = senha;
      campoSenha.dispatchEvent(new Event('input'));
    };
    const enviar = () => {
      tela.querySelector('form')!.dispatchEvent(new Event('submit'));
      fixture.detectChanges();
    };
    return { tela, router, preencher, enviar };
  }

  it('campos vazios: nao chama o back e mostra os avisos', () => {
    const { tela, enviar } = abrir();
    enviar();
    expect(auth.login).not.toHaveBeenCalled();
    expect(tela.textContent).toContain('Informe o login.');
    expect(tela.textContent).toContain('Informe a senha.');
  });

  it('login certo: entra e vai para a pagina inicial do perfil', () => {
    const { router, preencher, enviar } = abrir();
    auth.login.mockReturnValue(of({ id: 2, nome: 'U', login: 'u', perfis: ['USUARIO'] }));
    preencher(' usuario@scmaf.local ', 'Teste@2026');
    enviar();
    expect(auth.login).toHaveBeenCalledWith('usuario@scmaf.local', 'Teste@2026');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/minhas-solicitacoes/uso');
  });

  it('login errado: fica na tela, limpa a senha e libera o botao', () => {
    const { tela, router, preencher, enviar } = abrir();
    auth.login.mockReturnValue(throwError(() => new Error('401')));
    preencher('admin@scmaf.local', 'errada');
    enviar();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
    const [, campoSenha] = Array.from(tela.querySelectorAll('input'));
    expect(campoSenha.value).toBe('');
    expect(tela.querySelector('button')!.disabled).toBe(false);
  });
});