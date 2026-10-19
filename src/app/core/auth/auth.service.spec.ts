import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { vi, describe, it, beforeEach, afterEach, expect } from 'vitest';
import { AuthService, URL_CSRF, URL_LOGIN, URL_LOGOUT, URL_ME, URL_SENHA } from './auth.service';
import { UsuarioLogado } from './usuario-logado.model';


const ADMIN: UsuarioLogado = {
  id: 1,
  nome: 'Administrador do sistema',
  login: 'admin@scmaf.local',
  perfis: ['ADMINISTRADOR'],
};

describe('AuthService', () => {
  let auth: AuthService;
  let backFalso: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    auth = TestBed.inject(AuthService);
    backFalso = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
  });

  afterEach(() => backFalso.verify());

  it('carregarSessao: com sessao, guarda o usuario', () => {
    auth.carregarSessao().subscribe();
    backFalso.expectOne(URL_ME).flush(ADMIN);
    expect(auth.usuario()).toEqual(ADMIN);
    expect(auth.autenticado()).toBe(true);
  });

  it('carregarSessao: sem sessao (401), fica deslogado e nao propaga erro', () => {
    let resultado: unknown = 'nao chamou';
    auth.carregarSessao().subscribe((u) => (resultado = u));
    backFalso.expectOne(URL_ME).flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(resultado).toBeNull();
    expect(auth.autenticado()).toBe(false);
  });

  it('login: busca o token CSRF e depois envia login e senha', () => {
    auth.login('admin@scmaf.local', 'Scmaf@2026').subscribe();

    backFalso.expectOne(URL_CSRF).flush(null, { status: 204, statusText: 'No Content' });
    const req = backFalso.expectOne(URL_LOGIN);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ login: 'admin@scmaf.local', senha: 'Scmaf@2026' });
    req.flush(ADMIN);

    expect(auth.usuario()).toEqual(ADMIN);
  });

  it('login com erro: continua deslogado e devolve o erro para a tela', () => {
    let deuErro = false;
    auth.login('admin@scmaf.local', 'errada').subscribe({ error: () => (deuErro = true) });
    backFalso.expectOne(URL_CSRF).flush(null, { status: 204, statusText: 'No Content' });
    backFalso
      .expectOne(URL_LOGIN)
      .flush(
        { mensagem: 'Login ou senha invalidos.' },
        { status: 401, statusText: 'Unauthorized' },
      );

    expect(deuErro).toBe(true);
    expect(auth.autenticado()).toBe(false);
  });

  it('logout: avisa o back, limpa o usuario e vai para o login', () => {
    auth.carregarSessao().subscribe();
    backFalso.expectOne(URL_ME).flush(ADMIN);

    auth.logout().subscribe();
    const req = backFalso.expectOne(URL_LOGOUT);
    expect(req.request.method).toBe('POST');
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(auth.autenticado()).toBe(false);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/login');
  });

  it('logout com falha no back: mesmo assim sai na tela', () => {
    auth.logout().subscribe();
    backFalso.expectOne(URL_LOGOUT).error(new ProgressEvent('error'));
    expect(auth.autenticado()).toBe(false);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/login');
  });

  it('paginaInicial: primeira tela do menu de cada perfil', () => {
    auth.carregarSessao().subscribe();
    backFalso.expectOne(URL_ME).flush({ ...ADMIN, perfis: ['USUARIO'] });
    expect(auth.paginaInicial()).toBe('/minhas-solicitacoes/uso');
  });

  it('possuiAlgumPerfil: perfis acumulam (RF04)', () => {
    auth.carregarSessao().subscribe();
    backFalso.expectOne(URL_ME).flush({ ...ADMIN, perfis: ['COLABORADOR', 'USUARIO'] });
    expect(auth.possuiAlgumPerfil(['COLABORADOR'])).toBe(true);
    expect(auth.possuiAlgumPerfil(['USUARIO'])).toBe(true);
    expect(auth.possuiAlgumPerfil(['ADMINISTRADOR'])).toBe(false);
  });
  it('trocarSenha: envia PUT com a senha atual e a nova (RF06)', () => {
    let terminou = false;
    auth.trocarSenha('Antiga@2026', 'Nova@2026').subscribe(() => (terminou = true));

    const req = backFalso.expectOne(URL_SENHA);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ senhaAtual: 'Antiga@2026', novaSenha: 'Nova@2026' });
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(terminou).toBe(true);
  });
});