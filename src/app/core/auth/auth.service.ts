import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, map, Observable, of, switchMap, tap } from 'rxjs';
import { itensDoMenu } from '../../layout/menu';
import { semAvisoDeErro } from '../http/contexto';
import { Perfil } from './perfil';
import { UsuarioLogado } from './usuario-logado.model';

export const URL_CSRF = '/api/auth/csrf';
export const URL_LOGIN = '/api/auth/login';
export const URL_LOGOUT = '/api/auth/logout';
export const URL_ME = '/api/auth/me';
export const URL_SENHA = '/api/auth/senha';

/**
 * Sessao do usuario (RF01, RF02). 
 * O token CSRF e enviado pelo HttpClient do Angular sozinho (cookie XSRF-TOKEN).
 */

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly atual = signal<UsuarioLogado | null>(null);

  readonly usuario = this.atual.asReadonly();
  readonly autenticado = computed(() => this.atual() !== null);
  readonly perfis = computed<Perfil[]>(() => this.atual()?.perfis ?? []);

  /**Sem sessao, fica null, sem aviso na tela. */
  carregarSessao(): Observable<UsuarioLogado | null> {
    return this.http.get<UsuarioLogado>(URL_ME, { context: semAvisoDeErro() }).pipe(
      tap((usuario) => this.atual.set(usuario)),
      catchError(() => {
        this.atual.set(null);
        return of(null);
      }),
    );
  }

  login(login: string, senha: string): Observable<UsuarioLogado> {
    return this.http.get<void>(URL_CSRF, { context: semAvisoDeErro() }).pipe(
      switchMap(() => this.http.post<UsuarioLogado>(URL_LOGIN, { login, senha })),
      tap((usuario) => this.atual.set(usuario)),
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>(URL_LOGOUT, {}, { context: semAvisoDeErro() }).pipe(
      catchError(() => of(undefined)),
      map(() => undefined),
      tap(() => this.encerrarSessaoLocal()),
    );
  }

  trocarSenha(senhaAtual: string, novaSenha: string): Observable<void> {
    return this.http.put<void>(URL_SENHA, { senhaAtual, novaSenha });
  }

  encerrarSessaoLocal(): void {
    this.atual.set(null);
    if (!this.router.url.startsWith('/login')) {
      void this.router.navigateByUrl('/login');
    }
  }

  possuiAlgumPerfil(perfis: readonly Perfil[]): boolean {
    return perfis.some((perfil) => this.perfis().includes(perfil));
  }

  /** Primeira tela do menu do usuario. Sem nenhum item, cai na pagina "Em construcao". */
  paginaInicial(): string {
    const primeiro = itensDoMenu(this.perfis())[0];
    return primeiro ? `/${primeiro.rota}` : '/sem-acesso';
  }
}