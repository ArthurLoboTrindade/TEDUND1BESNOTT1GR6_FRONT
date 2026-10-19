import { HttpErrorResponse, HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { Observable, of, throwError, catchError } from 'rxjs';

// PROVISORIO: login de teste para rodar o ng serve sem o back.
// So e registrado em modo de desenvolvimento (app.config.ts).
// As chamadas de /api/auth seguem para o back; so quando ele nao responde (proxy devolve 502/503/504
// ou nao ha conexao) e que entram os usuarios abaixo, com qualquer senha.
// (Os dados fixos de /api/tipos-manejo sairam em 17/10: o endpoint real existe desde o CORE-2.)

const AUTH = '/api/auth/';
const CHAVE_SESSAO = 'scmaf.sessao-de-teste';

const PERFIS_DE_TESTE: Record<string, string[]> = {
  'admin@scmaf.local': ['ADMINISTRADOR'],
  'colaborador@scmaf.local': ['COLABORADOR'],
  'usuario@scmaf.local': ['USUARIO'],
  'duplo@scmaf.local': ['COLABORADOR', 'USUARIO'],
};

function responder(status: number, body: unknown = null): Observable<HttpResponse<unknown>> {
  return of(new HttpResponse({ status, body }));
}

function backForaDoAr(erro: unknown): boolean {
  return erro instanceof HttpErrorResponse && [0, 502, 503, 504].includes(erro.status);
}

function naoAutenticado(req: HttpRequest<unknown>, mensagem: string): Observable<never> {
  return throwError(
    () =>
      new HttpErrorResponse({
        status: 401,
        statusText: 'Unauthorized',
        url: req.url,
        error: { status: 401, erro: 'Nao autenticado', mensagem, caminho: req.url },
      }),
  );
}

// Guarda o usuario de teste na aba, para o F5 nao deslogar (como o cookie de sessao do back).
function sessaoDeTeste(): unknown {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVE_SESSAO) ?? 'null');
  } catch {
    return null;
  }
}

function fingirAuth(req: HttpRequest<unknown>, erro: unknown): Observable<HttpResponse<unknown>> {
  const caminho = req.url.slice(AUTH.length);

  if (caminho === 'csrf') {
    return responder(204);
  }
  if (caminho === 'me') {
    const usuario = sessaoDeTeste();
    return usuario
      ? responder(200, usuario)
      : naoAutenticado(req, 'E necessario estar autenticado para acessar este recurso.');
  }
  if (caminho === 'logout') {
    sessionStorage.removeItem(CHAVE_SESSAO);
    return responder(204);
  }
  if (caminho === 'senha') {
    return sessaoDeTeste()
      ? responder(204)
      : naoAutenticado(req, 'E necessario estar autenticado para acessar este recurso.');
  }
  if (caminho === 'login') {
    const login = ((req.body ?? {}) as { login?: string }).login?.trim().toLowerCase() ?? '';
    const perfis = PERFIS_DE_TESTE[login];
    if (!perfis) {
      return naoAutenticado(req, 'Login ou senha invalidos.');
    }
    const usuario = { id: 1, nome: `Teste (${perfis.join(' + ')})`, login, perfis };
    sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(usuario));
    return responder(200, usuario);
  }
  return throwError(() => erro);
}

export const dadosFixosInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(AUTH)) {
    return next(req);
  }
  return next(req).pipe(
    catchError((erro) => (backForaDoAr(erro) ? fingirAuth(req, erro) : throwError(() => erro))),
  );
};
