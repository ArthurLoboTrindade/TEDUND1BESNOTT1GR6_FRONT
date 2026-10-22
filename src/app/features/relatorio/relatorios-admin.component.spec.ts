import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { AuthService } from '../../core/auth/auth.service';
import { Perfil } from '../../core/auth/perfil';
import { FISCAIS, HIERARQUIA } from './relatorio-admin.fixtures';
import { SEM_SOLICITACOES } from './relatorio-solicitacoes.fixtures';
import { RelatorioService } from './relatorio.service';
import { RelatoriosComponent } from './relatorios.component';


function abrir(perfis: Perfil[]): HTMLElement {
  TestBed.configureTestingModule({
    imports: [RelatoriosComponent],
    providers: [
      provideRouter([]),
      { provide: AuthService, useValue: { possuiAlgumPerfil: (lista: readonly Perfil[]) => lista.some((p) => perfis.includes(p)) } },
      {
        provide: RelatorioService,
        useValue: { pontosDoColaborador: () => of({ emitidoPor: 'X', emitidoEm: '2026-10-22T11:15:00', pontos: [] }), solicitacoesDoColaborador: () => of(SEM_SOLICITACOES), hierarquia: () => of(HIERARQUIA), fiscais: () => of(FISCAIS) },
      },
    ],
  });
  const fixture = TestBed.createComponent(RelatoriosComponent);
  fixture.detectChanges();
  return fixture.nativeElement;
}

describe('RelatoriosComponent (administrador)', () => {
  it('RF30: OAG, UC e area, com listas vazias e inativo', () => {
    const tela = abrir(['ADMINISTRADOR']);
    const area = tela.querySelectorAll('tr.area');
    expect(area.length).toBe(1);
    expect(area[0].textContent).toContain('AM-REL2');
    expect(area[0].textContent).toContain('Inativo');
    expect(area[0].textContent).toContain('Pesquisa REL, Visitacao REL');
    expect(tela.textContent).toContain('Nenhuma unidade de conservação'); // OAG-REL
    expect(tela.textContent).toContain('Nenhuma área de manejo');        // UC-REL
  });

  it('RF31: fiscal com UC e situacao', () => {
    const linha = abrir(['ADMINISTRADOR']).querySelector('tr.fiscal');
    expect(linha?.textContent).toContain('F-0001');
    expect(linha?.textContent).toContain('UC-TESTE');
    expect(linha?.textContent).toContain('Inativo');
  });

  it('RN24: os dois relatorios mostram emissor e data e hora', () => {
    const emissoes = abrir(['ADMINISTRADOR']).querySelectorAll('.emissao');
    expect(emissoes.length).toBe(2);
    expect(emissoes[0].textContent).toContain('Emitido por Administrador do sistema em 21/10/2026 18:26');
  });

  it('links de impressao abrem as paginas certas numa aba nova', () => {
    const tela = abrir(['ADMINISTRADOR']);
    const hierarquia = tela.querySelector<HTMLAnchorElement>('a.imprimir-hierarquia');
    const fiscais = tela.querySelector<HTMLAnchorElement>('a.imprimir-fiscais');
    expect(hierarquia?.getAttribute('href')).toBe('/imprimir/relatorios/hierarquia');
    expect(fiscais?.getAttribute('href')).toBe('/imprimir/relatorios/fiscais');
    expect(hierarquia?.getAttribute('target')).toBe('_blank');
  });

  it('colaborador nao ve as secoes do administrador', () => {
    const tela = abrir(['COLABORADOR']);
    expect(tela.querySelector('a.imprimir-hierarquia')).toBeNull();
    expect(tela.querySelector('tr.fiscal')).toBeNull();
  });
});