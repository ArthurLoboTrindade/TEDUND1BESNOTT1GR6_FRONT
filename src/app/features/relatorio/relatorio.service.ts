import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { RelatorioFiscais, RelatorioHierarquico, RelatorioPontos } from './relatorio-admin.model';
import { RelatorioSolicitacoes } from './relatorio-solicitacoes.model';

export const URL_RELATORIO_PONTOS = '/api/relatorios/colaborador/pontos';
export const URL_RELATORIO_SOLICITACOES_COLABORADOR = '/api/relatorios/colaborador/solicitacoes';
export const URL_RELATORIO_SOLICITACOES_USUARIO = '/api/relatorios/usuario/solicitacoes';
export const URL_RELATORIO_HIERARQUIA = '/api/relatorios/administrador/hierarquia';
export const URL_RELATORIO_FISCAIS = '/api/relatorios/administrador/fiscais';

/**
 * Relatorios em tela, impressos pelo navegador.
 * O back devolve tudo de uma vez (sem paginacao): "todas as informacoes cadastradas".
 */
@Injectable({ providedIn: 'root' })
export class RelatorioService {
  private readonly http = inject(HttpClient);

  /** RF46 + RN17 + RN24: pontos da UC do fiscal logado, com o emissor. */
  pontosDoColaborador(): Observable<RelatorioPontos> {
    return this.http.get<RelatorioPontos>(URL_RELATORIO_PONTOS);
  }
  
  /** RF30 + RN24 (administrador). */
  hierarquia(): Observable<RelatorioHierarquico> {
    return this.http.get<RelatorioHierarquico>(URL_RELATORIO_HIERARQUIA);
  }

  /** RF31 + RN24 (administrador). */
  fiscais(): Observable<RelatorioFiscais> {
    return this.http.get<RelatorioFiscais>(URL_RELATORIO_FISCAIS);
  }

  /** RF46 + RN24: solicitacoes (uso e instalacao) aprovadas e reprovadas pelo colaborador logado, com o emissor. */
  solicitacoesDoColaborador(): Observable<RelatorioSolicitacoes> {
    return this.http.get<RelatorioSolicitacoes>(URL_RELATORIO_SOLICITACOES_COLABORADOR);
  }

  /** RF55 + RN18 + RN24: solicitacoes (uso e instalacao) do usuario logado, com o emissor. */
  solicitacoesDoUsuario(): Observable<RelatorioSolicitacoes> {
    return this.http.get<RelatorioSolicitacoes>(URL_RELATORIO_SOLICITACOES_USUARIO);
  }
}
