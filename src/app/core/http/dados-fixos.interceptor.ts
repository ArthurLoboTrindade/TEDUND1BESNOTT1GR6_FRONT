   import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
   import { of } from 'rxjs';

   // PROVISORIO (07/10): finge o back de /api/tipos-manejo enquanto o endpoint
   // da Eduarda nao existe. So e registrado em modo de desenvolvimento (app.config.ts).
   // APAGAR este arquivo e o registro quando o endpoint real existir.

   const ENDPOINT = '/api/tipos-manejo';

   let tipos = [
     { id: 1, nome: 'Manejo sustentável', descricao: 'Exploração com plano de manejo', dataCadastro: '2026-10-01T09:00:00', status: 'ATIVO' },
     { id: 2, nome: 'Recuperação de área degradada', descricao: 'Reflorestamento e controle de erosão', dataCadastro: '2026-10-02T10:30:00', status: 'ATIVO' },
     { id: 3, nome: 'Pesquisa científica', descricao: 'Coleta e monitoramento de espécies', dataCadastro: '2026-10-03T14:00:00', status: 'ATIVO' },
     { id: 4, nome: 'Uso público', descricao: 'Trilhas e visitação orientada', dataCadastro: '2026-10-04T08:15:00', status: 'INATIVO' },
   ];

   export const dadosFixosInterceptor: HttpInterceptorFn = (req, next) => {
     if (!req.url.startsWith(ENDPOINT)) {
       return next(req);
     }

     if (req.method === 'GET' && req.url === ENDPOINT) {
       const pagina = Number(req.params.get('page') ?? 0);
       const tamanho = Number(req.params.get('size') ?? 20);
       const nome = (req.params.get('nome') ?? '').toLowerCase();
       const status = req.params.get('status');
       const filtrados = tipos.filter(
         (t) => t.nome.toLowerCase().includes(nome) && (!status || t.status === status),
       );
       return of(
         new HttpResponse({
           status: 200,
           body: {
             conteudo: filtrados.slice(pagina * tamanho, (pagina + 1) * tamanho),
             pagina,
             tamanho,
             totalElementos: filtrados.length,
             totalPaginas: Math.ceil(filtrados.length / tamanho),
           },
         }),
       );
     }

     const [, id, acao] = req.url.slice(ENDPOINT.length).split('/');
     const numero = Number(id);
     if (req.method === 'PATCH' && acao === 'inativar') {
       tipos = tipos.map((t) => (t.id === numero ? { ...t, status: 'INATIVO' } : t));
     } else if (req.method === 'PATCH' && acao === 'reativar') {
       tipos = tipos.map((t) => (t.id === numero ? { ...t, status: 'ATIVO' } : t));
     } else if (req.method === 'DELETE') {
       tipos = tipos.filter((t) => t.id !== numero);
     }
     return of(new HttpResponse({ status: 204 }));
   };