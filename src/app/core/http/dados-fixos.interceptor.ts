   import { HttpErrorResponse, HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
   import { Observable, of, throwError, catchError } from 'rxjs';

   // PROVISORIO (07/10): finge o back de /api/tipos-manejo enquanto o endpoint
   // da Eduarda nao existe. So e registrado em modo de desenvolvimento (app.config.ts).
   // APAGAR este arquivo e o registro quando o endpoint real existir.

   const ENDPOINT = '/api/tipos-manejo';

   interface TipoFixo {
     id: number;
     nome: string;
     descricao: string | null;
     dataCadastro: string;
     status: string;
   }

   let tipos: TipoFixo[] = [
     { id: 1, nome: 'Manejo sustentável', descricao: 'Exploração com plano de manejo', dataCadastro: '2026-10-01T09:00:00', status: 'ATIVO' },
     { id: 2, nome: 'Recuperação de área degradada', descricao: 'Reflorestamento e controle de erosão', dataCadastro: '2026-10-02T10:30:00', status: 'ATIVO' },
     { id: 3, nome: 'Pesquisa científica', descricao: 'Coleta e monitoramento de espécies', dataCadastro: '2026-10-03T14:00:00', status: 'ATIVO' },
     { id: 4, nome: 'Uso público', descricao: 'Trilhas e visitação orientada', dataCadastro: '2026-10-04T08:15:00', status: 'INATIVO' },
   ];

   function responder(status: number, body: unknown = null): Observable<HttpResponse<unknown>> {
     return of(new HttpResponse({ status, body }));
   }

   // Imita o ErroResponse do back (400 com a lista de campos).
   function erroDeCampo(req: HttpRequest<unknown>, campo: string, mensagem: string): Observable<never> {
     return throwError(
       () =>
         new HttpErrorResponse({
           status: 400,
           statusText: 'Bad Request',
           url: req.url,
           error: {
             status: 400,
             erro: 'Requisicao invalida',
             mensagem: 'Um ou mais campos estao invalidos.',
             caminho: req.url,
             campos: [{ campo, mensagem }],
           },
         }),
     );
   }

   function nomeRepetido(nome: string, ignorarId?: number): boolean {
     const procurado = nome.trim().toLowerCase();
     return tipos.some((t) => t.id !== ignorarId && t.nome.trim().toLowerCase() === procurado);
   }

   // PROVISORIO: login de teste para rodar o ng serve sem o back.
   // As chamadas de /api/auth seguem para o back; so quando ele nao responde (proxy devolve 502/503/504
   // ou nao ha conexao) e que entram os usuarios abaixo, com qualquer senha.
   const AUTH = '/api/auth/';
   const CHAVE_SESSAO = 'scmaf.sessao-de-teste';

   const PERFIS_DE_TESTE: Record<string, string[]> = {
     'admin@scmaf.local': ['ADMINISTRADOR'],
     'colaborador@scmaf.local': ['COLABORADOR'],
     'usuario@scmaf.local': ['USUARIO'],
     'duplo@scmaf.local': ['COLABORADOR', 'USUARIO'],
   };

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
     if (req.url.startsWith(AUTH)) {
       return next(req).pipe(
         catchError((erro) => (backForaDoAr(erro) ? fingirAuth(req, erro) : throwError(() => erro))),
       );
     }
     
     if (!req.url.startsWith(ENDPOINT)) {
       return next(req);
     }

     const [, id, acao] = req.url.slice(ENDPOINT.length).split('/');
     const numero = Number(id);
     const corpo = (req.body ?? {}) as { nome?: string | null; descricao?: string | null };

     if (req.method === 'GET' && !id) {
       const pagina = Number(req.params.get('page') ?? 0);
       const tamanho = Number(req.params.get('size') ?? 20);
       const filtroNome = (req.params.get('nome') ?? '').toLowerCase();
       const status = req.params.get('status');
       const filtrados = tipos.filter(
         (t) => t.nome.toLowerCase().includes(filtroNome) && (!status || t.status === status),
       );
       return responder(200, {
         conteudo: filtrados.slice(pagina * tamanho, (pagina + 1) * tamanho),
         pagina,
         tamanho,
         totalElementos: filtrados.length,
         totalPaginas: Math.ceil(filtrados.length / tamanho),
       });
     }

     if (req.method === 'GET') {
       const tipo = tipos.find((t) => t.id === numero);
       return tipo
         ? responder(200, tipo)
         : throwError(
             () =>
               new HttpErrorResponse({
                 status: 404,
                 statusText: 'Not Found',
                 url: req.url,
                 error: { status: 404, mensagem: 'Tipo de manejo nao encontrado.' },
               }),
           );
     }

     if (req.method === 'POST' || req.method === 'PUT') {
       const nome = corpo.nome?.trim();
       if (!nome) {
         return erroDeCampo(req, 'nome', 'nao pode estar em branco');
       }
       const editando = req.method === 'PUT' ? numero : undefined;
       if (nomeRepetido(nome, editando)) {
         return erroDeCampo(req, 'nome', 'ja existe um tipo de manejo com este nome');
       }
       if (req.method === 'POST') {
         const novo: TipoFixo = {
           id: Math.max(0, ...tipos.map((t) => t.id)) + 1,
           nome,
           descricao: corpo.descricao ?? null,
           dataCadastro: new Date().toISOString().slice(0, 19),
           status: 'ATIVO',
         };
         tipos = [...tipos, novo];
         return responder(201, novo);
       }
       tipos = tipos.map((t) => (t.id === numero ? { ...t, nome, descricao: corpo.descricao ?? null } : t));
       return responder(200, tipos.find((t) => t.id === numero));
     }

     if (req.method === 'PATCH' && acao === 'inativar') {
       tipos = tipos.map((t) => (t.id === numero ? { ...t, status: 'INATIVO' } : t));
     } else if (req.method === 'PATCH' && acao === 'reativar') {
       tipos = tipos.map((t) => (t.id === numero ? { ...t, status: 'ATIVO' } : t));
     } else if (req.method === 'DELETE') {
       tipos = tipos.filter((t) => t.id !== numero);
     }
     return responder(204);
   };