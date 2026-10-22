import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { AuthService } from '../../core/auth/auth.service';
import { Perfil } from '../../core/auth/perfil';
import { RELATORIO_AVALIADAS, SEM_SOLICITACOES } from './relatorio-solicitacoes.fixtures';
import { RelatorioSolicitacoes } from './relatorio-solicitacoes.model';
import { RelatorioService } from './relatorio.service';
import { RelatoriosComponent } from './relatorios.component';

function abrir(perfis: Perfil[], solicitacoes: Observable<RelatorioSolicitacoes> = of(RELATORIO_AVALIADAS)): HTMLElement {
  TestBed.configureTestingModule({
    imports: [RelatoriosComponent],
    providers: [
      provideRouter([]),
      { provide: AuthService, useValue: { possuiAlgumPerfil: (lista: readonly Perfil[]) => lista.some((p) => perfis.includes(p)) } },
      {
        provide: RelatorioService,
        useValue: { pontosDoColaborador: () => of({ emitidoPor: 'X', emitidoEm: '2026-10-22T11:15:00', pontos: [] }), solicitacoesDoColaborador: () => solicitacoes, solicitacoesDoUsuario: () => of(SEM_SOLICITACOES) },
      },
    ],
  });
  const fixture = TestBed.createComponent(RelatoriosComponent);
  fixture.detectChanges();
  return fixture.nativeElement;
}

describe('RelatoriosComponent (colaborador, RF46)', () => {
  it('lista as solicitacoes avaliadas com tipo, pedido, resultado e justificativa', () => {
    const linhas = abrir(['COLABORADOR']).querySelectorAll('tr.solicitacao');
    expect(linhas.length).toBe(3);
    expect(linhas[0].textContent).toContain('Uso');
    expect(linhas[0].textContent).toContain('02/07/2027, 07:00 às 08:00');
    expect(linhas[0].textContent).toContain('Reprovada');
    expect(linhas[0].textContent).toContain('Area em manutencao');
    expect(linhas[1].textContent).toContain('Aprovada'); // CONCLUIDA conta como aprovada
    expect(linhas[2].textContent).toContain('Instalação');
    expect(linhas[2].textContent).toContain('Câmera, Sensor; Monitor');
    expect(linhas[0].textContent).toContain('Usuario de teste');
  });

  it('solicitacoes avaliadas com emissor e data e hora (RN24)', () => {
    const emissoes = abrir(['COLABORADOR']).querySelectorAll('.emissao');
    expect(emissoes[1]?.textContent).toContain('Emitido por Colaborador de teste em 22/10/2026 11:20');
  });

  it('sem solicitacoes avaliadas: mostra o aviso', () => {
    const tela = abrir(['COLABORADOR'], of(SEM_SOLICITACOES));
    expect(tela.textContent).toContain('Nenhuma solicitação avaliada.');
  });

  it('se a busca falha, mostra a mensagem', () => {
    const tela = abrir(['COLABORADOR'], throwError(() => new Error('422')));
    expect(tela.querySelector('.erro')?.textContent).toContain('Não foi possível carregar');
  });

  it('o link Imprimir abre a pagina das solicitacoes numa aba nova', () => {
    const link = abrir(['COLABORADOR']).querySelector<HTMLAnchorElement>('a.imprimir-solicitacoes');
    expect(link?.getAttribute('href')).toBe('/imprimir/relatorios/solicitacoes-avaliadas');
    expect(link?.getAttribute('target')).toBe('_blank');
  });

  it('usuario nao ve as solicitacoes avaliadas', () => {
    expect(abrir(['USUARIO']).querySelector('a.imprimir-solicitacoes')).toBeNull();
  });
});
