import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { MENU } from '../../layout/menu';
import { AuthService } from './auth.service';
import { Perfil } from './perfil';

export const autenticadoGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.autenticado() ? true : inject(Router).parseUrl('/login');
};

export const visitanteGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.autenticado() ? inject(Router).parseUrl(auth.paginaInicial()) : true;
};

/*
 * Rota que nao esta no menu (ex.: caminho digitado errado) segue para "Em construcao".
 * O back continua sendo quem garante o acesso (403).
 */
export const perfilGuard: CanActivateChildFn = (_rota, estado) => {
  const auth = inject(AuthService);
  const caminho = estado.url.split(/[?#]/)[0];
  const item = MENU.find((i) => caminho === `/${i.rota}` || caminho.startsWith(`/${i.rota}/`));
  if (!item || auth.possuiAlgumPerfil(item.perfis)) {
    return true;
  }
  return inject(Router).parseUrl(auth.paginaInicial());
};

export function exigePerfil(...perfis: Perfil[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    return auth.possuiAlgumPerfil(perfis) ? true : inject(Router).parseUrl(auth.paginaInicial());
  };
}