import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { AuthService } from '../../core/auth/auth.service';
import { Perfil } from '../../core/auth/perfil';
import { PontoMonitoramento } from '../ponto/ponto.model';
import { RelatorioService } from './relatorio.service';
import { RelatoriosComponent } from './relatorios.component';

/** Ponto de exemplo dos testes: torre inativa, com equipamento e software. */
function torreInativa(): PontoMonitoramento {
  return {
    id: 1,
    sigla: 'REL-T1',
    nome: 'Torre do relatorio',
    tipo: 'TORRE_OBSERVACAO',
    capacidade: { valor: 5, unidade: 'PESSOAS' },
    coordenadas: { latitude: -12.9, longitude: -38.5 },
    disponibilidade: 'DISPONIVEL',
    motivoInativacao: 'MANUTENCAO',
    equipamentos: [{ tipo: 'CAMERA', descricao: 'Camera de trilha' }],
    softwares: [
      {
        nome: 'Monitor',
        urlDownload: 'https://exemplo.org/monitor',
        tipoLicenca: 'SOFTWARE_LIVRE',
        objetivo: 'Contagem',
        especiesAtividades: ['Mico-leao-dourado'],
      },
    ],
    dataCadastro: '2026-10-19T15:32:17',
    status: 'INATIVO',
  };
}

function abrir(perfis: Perfil[], pontos: PontoMonitoramento[] = []): HTMLElement {
  TestBed.configureTestingModule({
    imports: [RelatoriosComponent],
    providers: [
      provideRouter([]),
      { provide: AuthService, useValue: { possuiAlgumPerfil: (lista: readonly Perfil[]) => lista.some((p) => perfis.includes(p)) } },
      { provide: RelatorioService, useValue: { pontosDoColaborador: () => of(pontos) } },
    ],
  });
  const fixture = TestBed.createComponent(RelatoriosComponent);
  fixture.detectChanges();
  return fixture.nativeElement;
}

describe('RelatoriosComponent', () => {
  it('colaborador: mostra uma linha por ponto, com situacao, equipamento e software', () => {
    const tela = abrir(['COLABORADOR'], [torreInativa()]);
    const linhas = tela.querySelectorAll('tr.ponto');
    expect(linhas.length).toBe(1);
    expect(linhas[0].textContent).toContain('REL-T1');
    expect(linhas[0].textContent).toContain('Inativo');
    expect(linhas[0].textContent).toContain('Manutenção');
    expect(linhas[0].textContent).toContain('Torre de observação');
    expect(linhas[0].textContent).toContain('Câmera');
    expect(linhas[0].textContent).toContain('Camera de trilha');
    expect(linhas[0].textContent).toContain('Mico-leao-dourado');
  });

  it('colaborador sem pontos: avisa que nao ha pontos', () => {
    const tela = abrir(['COLABORADOR']);
    expect(tela.querySelector('.vazio')?.textContent).toContain('Nenhum ponto cadastrado');
    expect(tela.querySelector('table')).toBeNull();
  });

  it('administrador e usuario: nenhum relatorio disponivel', () => {
    for (const perfil of ['ADMINISTRADOR', 'USUARIO'] as Perfil[]) {
      TestBed.resetTestingModule();
      const tela = abrir([perfil], [torreInativa()]);
      expect(tela.querySelector('.sem-relatorio')?.textContent).toContain('Nenhum relatório disponível');
      expect(tela.querySelector('table')).toBeNull();
    }
  });

  it('o link Imprimir abre a pagina de impressao numa aba nova', () => {
    const link = abrir(['COLABORADOR'], [torreInativa()]).querySelector<HTMLAnchorElement>('a.imprimir');
    expect(link?.getAttribute('href')).toBe('/imprimir/relatorios/pontos');
    expect(link?.getAttribute('target')).toBe('_blank');
  });
});