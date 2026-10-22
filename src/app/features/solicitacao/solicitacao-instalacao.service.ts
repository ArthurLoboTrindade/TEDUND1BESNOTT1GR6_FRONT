import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { rotulo, TIPOS_EQUIPAMENTO } from '../ponto/ponto.opcoes';
import { SolicitacaoInstalacao } from './solicitacao-instalacao.model';

export const URL_SOLICITACOES_INSTALACAO = '/api/solicitacoes-instalacao';

/** Usuario: os proprios pedidos (RN18). Colaborador: pendentes e aprovadas da UC dele (RN17, filtro no back). */
@Injectable({ providedIn: 'root' })
export class SolicitacaoInstalacaoService {
  private readonly http = inject(HttpClient);

  listar(): Observable<SolicitacaoInstalacao[]> {
    return this.http.get<SolicitacaoInstalacao[]>(URL_SOLICITACOES_INSTALACAO);
  }

  criar(dados: object): Observable<SolicitacaoInstalacao> {
    return this.http.post<SolicitacaoInstalacao>(URL_SOLICITACOES_INSTALACAO, dados);
  }

  editar(id: number, dados: object): Observable<SolicitacaoInstalacao> {
    return this.http.put<SolicitacaoInstalacao>(`${URL_SOLICITACOES_INSTALACAO}/${id}`, dados);
  }

  cancelar(id: number): Observable<void> {
    return this.http.patch<void>(`${URL_SOLICITACOES_INSTALACAO}/${id}/cancelar`, {});
  }

  /** RF42 (colaborador). */
  pendentes(): Observable<SolicitacaoInstalacao[]> {
    return this.http.get<SolicitacaoInstalacao[]>(`${URL_SOLICITACOES_INSTALACAO}/pendentes`);
  }

  /** RF44: aprovadas, aguardando a instalacao. */
  aprovadas(): Observable<SolicitacaoInstalacao[]> {
    return this.http.get<SolicitacaoInstalacao[]>(`${URL_SOLICITACOES_INSTALACAO}/aprovadas`);
  }

  /** RF43. */
  aprovar(id: number): Observable<void> {
    return this.http.patch<void>(`${URL_SOLICITACOES_INSTALACAO}/${id}/aprovar`, {});
  }

  /** RF45 + RN14: justificativa obrigatoria. */
  reprovar(id: number, justificativa: string): Observable<void> {
    return this.http.patch<void>(`${URL_SOLICITACOES_INSTALACAO}/${id}/reprovar`, { justificativa });
  }

  /** RF44: uma lista de especies/atividades por software, na mesma ordem da solicitacao. */
  concluir(id: number, especiesPorSoftware: string[][]): Observable<void> {
    return this.http.patch<void>(`${URL_SOLICITACOES_INSTALACAO}/${id}/concluir`, { especiesPorSoftware });
  }
}

type Plano = Record<string, unknown>;

// O formulario generico nao tem listas: mostra o PRIMEIRO software em campos planos.
// Na edicao, os softwares alem do primeiro sao preservados (mesma ideia da torre/posto).

/** Item do back → formulario. */
export function instalacaoParaTela(item: SolicitacaoInstalacao): object {
  const software = item.softwares?.[0];
  return {
    ...item,
    software: software
      ? { nome: software.nome, urlDownload: software.urlDownload, tipoLicenca: software.tipoLicenca, objetivo: software.objetivo ?? null }
      : null,
  };
}

/** Formulario → back: o software plano vira a lista softwares. QA-04 (ao menos um item) quem confere e o back. */
export function instalacaoParaEnvio(valor: Plano, original: SolicitacaoInstalacao | null): Plano {
  const software = (valor['software'] ?? {}) as Plano;
  const novos = software['nome']
    ? [
        {
          nome: software['nome'],
          urlDownload: software['urlDownload'] ?? null,
          tipoLicenca: software['tipoLicenca'] ?? null,
          objetivo: software['objetivo'] ?? null,
        },
      ]
    : [];
  return {
    pontoId: valor['pontoId'],
    equipamentos: (valor['equipamentos'] as unknown[] | null) ?? [],
    softwares: [...novos, ...(original?.softwares?.slice(1) ?? [])],
  };
}

/** [CAMERA, SENSOR] → "Câmera, Sensor" */
export function nomesEquipamentos(tipos: string[] | null | undefined): string {
  return tipos?.length ? tipos.map((tipo) => rotulo(TIPOS_EQUIPAMENTO, tipo)).join(', ') : '—';
}

/** "Arara-azul,  Tucano , " → ["Arara-azul", "Tucano"] */
export function separarEspecies(texto: string | null | undefined): string[] {
  return String(texto ?? '')
    .split(',')
    .map((especie) => especie.trim())
    .filter((especie) => especie !== '');
}