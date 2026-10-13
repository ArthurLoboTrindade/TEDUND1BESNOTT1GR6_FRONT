import { TestBed } from "@angular/core/testing";
import{
    HttpClient,
    HttpErrorResponse,
    provideHttpClient,
    withInterceptors,
} from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from "@angular/common/http/testing";
import {vi, describe, beforeEach,afterEach, it, expect } from 'vitest';
import { AuthService } from '../auth/auth.service';
import {MensagemService} from '../../shared/ui/mensagem.service';
import { semAvisoDeErro } from './contexto';
import {erroInterceptor} from './erro.interceptor';

describe('erroInterceptor', () => {
     let http: HttpClient;
     let backFalso: HttpTestingController;
     const mensagem = { erro: vi.fn(), sucesso: vi.fn() };
     const auth = { encerrarSessaoLocal: vi.fn() };

    beforeEach(() => {
       mensagem.erro.mockClear();
       TestBed.configureTestingModule({
         providers: [
           provideHttpClient(withInterceptors([erroInterceptor])),
           provideHttpClientTesting(),
           { provide: MensagemService, useValue: mensagem },
           { provide: AuthService, useValue: auth },
         ],
       });
       http = TestBed.inject(HttpClient);
       backFalso = TestBed.inject(HttpTestingController);
     });

     afterEach(() => backFalso.verify());

     function chamarEResponder(corpo: object | string | null, status: number, statusText: string, url = '/api/teste'): unknown {
       let erroRecebido: unknown;
       http.get('/api/teste').subscribe({ error: (e) => (erroRecebido = e) });
       backFalso.expectOne('/api/teste').flush(corpo, { status, statusText });
       return erroRecebido;
     }

     it('400 com campos: mostra a mensagem e lista os campos', () => {
       chamarEResponder(
         {
           status: 400,
           mensagem: 'Um ou mais campos estao invalidos.',
           campos: [
             { campo: 'sigla', mensagem: 'nao pode estar em branco' },
             { campo: 'nome', mensagem: 'nao pode estar em branco' },
           ],
         },
         400,
         'Bad Request',
       );
       expect(mensagem.erro).toHaveBeenCalledWith(
         'Um ou mais campos estao invalidos. Campos: sigla, nome.',
       );
     });

     it('422 de regra de negocio: mostra a mensagem do back', () => {
       chamarEResponder(
         { status: 422, mensagem: 'Ja existe um orgao com esta sigla.', codigo: 'RN21' },
         422,
         'Unprocessable Entity',
       );
       expect(mensagem.erro).toHaveBeenCalledWith('Ja existe um orgao com esta sigla.');
     });

     it('401 sem corpo: avisa que a sessao expirou', () => {
       chamarEResponder(null, 401, 'Unauthorized');
       expect(mensagem.erro).toHaveBeenCalledWith('Sua sessão expirou. Entre novamente.');
     });

     it('403 sem corpo: avisa falta de permissao', () => {
       chamarEResponder(null, 403, 'Forbidden');
       expect(mensagem.erro).toHaveBeenCalledWith('Você não tem permissão para esta ação.');
     });

     it('500 em HTML (Nginx): mostra o texto generico', () => {
       chamarEResponder('<html>erro</html>', 500, 'Internal Server Error');
       expect(mensagem.erro).toHaveBeenCalledWith('Ocorreu um erro inesperado. Tente novamente.');
     });

     it('back fora do ar (status 0): avisa falta de conexao', () => {
       http.get('/api/teste').subscribe({ error: () => {} });
       backFalso.expectOne('/api/teste').error(new ProgressEvent('error'));
       expect(mensagem.erro).toHaveBeenCalledWith('Sem conexão com o servidor. Tente novamente.');
     });

     it('devolve o erro para a tela, com os campos intactos', () => {
       const erro = chamarEResponder(
         { status: 400, mensagem: 'Invalido.', campos: [{ campo: 'sigla', mensagem: 'x' }] },
         400,
         'Bad Request',
       );
       expect(erro).toBeInstanceOf(HttpErrorResponse);
       expect((erro as HttpErrorResponse).error.campos).toHaveLength(1);
     });

     it('requisicao marcada sem aviso: nao mostra mensagem', () => {
    http.get('/api/auth/me', { context: semAvisoDeErro() }).subscribe({ error: () => {} });
    backFalso.expectOne('/api/auth/me').flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(mensagem.erro).not.toHaveBeenCalled();
    expect(auth.encerrarSessaoLocal).not.toHaveBeenCalled();
     });

     it('403 sem corpo: avisa falta de permissao', () => {
      chamarEResponder(null, 403, 'Forbidden');
      expect(mensagem.erro).toHaveBeenCalledWith('Você não tem permissão para esta ação.');
     });

     it('500 em HTML (Nginx): mostra o texto generico', () => {
      chamarEResponder('<html>erro</html>', 500, 'Internal Server Error');
      expect(mensagem.erro).toHaveBeenCalledWith('Ocorreu um erro inesperado. Tente novamente.');
     });

     it('back fora do ar (status 0): avisa falta de conexao', () => {
      http.get('/api/teste').subscribe({ error: () => {} });
      backFalso.expectOne('/api/teste').error(new ProgressEvent('error'));
      expect(mensagem.erro).toHaveBeenCalledWith('Sem conexão com o servidor. Tente novamente.');
     });

     it('devolve o erro para a tela, com os campos intactos', () => {
      const erro = chamarEResponder(
        { status: 400, mensagem: 'Invalido.', campos: [{ campo: 'sigla', mensagem: 'x' }] },
        400,
        'Bad Request',
      );
      expect(erro).toBeInstanceOf(HttpErrorResponse);
      expect((erro as HttpErrorResponse).error.campos).toHaveLength(1);
     });
   });