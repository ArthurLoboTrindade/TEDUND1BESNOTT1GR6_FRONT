import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { MensagemService } from '../../shared/ui/mensagem.service';
import { ErroResponse } from '../models/erro.model';
import { SEM_AVISO_DE_ERRO } from './contexto';

const SESSAO_EXPIRADA = 'Sua sessão expirou. Entre novamente.';

export const erroInterceptor: HttpInterceptorFn = (req, next) => {
  const mensagem = inject(MensagemService);
  const auth = inject(AuthService);

  return next(req).pipe(
    catchError((resposta: HttpErrorResponse) => {
      
      const sessaoExpirada = resposta.status === 401 && !req.url.startsWith('/api/auth/');

      if (sessaoExpirada) {
        auth.encerrarSessaoLocal();
      }

      if (!req.context.get(SEM_AVISO_DE_ERRO)) {
        mensagem.erro(sessaoExpirada ? SESSAO_EXPIRADA : montarMensagem(resposta));
      }

      return throwError(() => resposta);
    }),
  );
};

function montarMensagem(resposta: HttpErrorResponse): string {
  if (resposta.status === 0) {
    return 'Sem conexão com o servidor. Tente novamente.';
  }

  const corpo = resposta.error as Partial<ErroResponse> | null;

  if (corpo?.mensagem) {
    if (corpo.campos?.length) {
      const nomes = corpo.campos.map((c) => c.campo).join(', ');
      return `${corpo.mensagem} Campos: ${nomes}.`;
    }
    return corpo.mensagem;
  }

  if (resposta.status === 401) {
    return SESSAO_EXPIRADA;
  }
  if (resposta.status === 403) {
    return 'Você não tem permissão para esta ação.';
  }
  return 'Ocorreu um erro inesperado. Tente novamente.';
}