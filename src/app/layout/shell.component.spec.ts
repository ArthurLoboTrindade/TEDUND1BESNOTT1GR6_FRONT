import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi, describe, it, expect } from 'vitest';
import { Perfil } from '../core/auth/perfil';
import { itensDoMenu, MENU } from './menu';
import { ShellComponent } from './shell.component';
import { AuthService } from '../core/auth/auth.service';
import { MatDialog } from '@angular/material/dialog';
import { TrocarSenhaDialogComponent } from './trocar-senha-dialog.component';

const auth = {
  usuario: signal({ id: 1, nome: 'Fulana', login: 'f@scmaf.local', perfis: [] as Perfil[] }),
  perfis: signal<Perfil[]>([]),
  logout: vi.fn(() => of(undefined)),
};

function abrir(perfis: Perfil[]): HTMLElement {
  auth.perfis.set(perfis);
  auth.logout.mockClear();
  TestBed.configureTestingModule({ imports: [ShellComponent], providers: [provideRouter([]), { provide: AuthService, useValue: auth }] });
  const fixture = TestBed.createComponent(ShellComponent);
  fixture.detectChanges();
  return fixture.nativeElement;
}

function links(tela: HTMLElement): HTMLAnchorElement[] {
  return Array.from(tela.querySelectorAll<HTMLAnchorElement>('a[mat-list-item]'));
}

describe('ShellComponent', () => {
  it('mostra a barra com o nome do sistema e o nome do usuario', () => {
    const barra = abrir(['ADMINISTRADOR']).querySelector('.barra');
    expect(barra?.textContent).toContain('SCMAF');
    expect(barra?.textContent).toContain('Fulana');
  });

  it('com os tres perfis, mostra um link para cada item do menu', () => {
    expect(links(abrir(['ADMINISTRADOR', 'COLABORADOR', 'USUARIO'])).length).toBe(MENU.length);
   });

  it('mostra so os itens do perfil do usuario logado.)', () => {
    const tela = abrir(['USUARIO']);
    expect(links(tela).length).toBe(itensDoMenu(['USUARIO']).length);
    expect(tela.textContent).not.toContain('Tipos de manejo');
  });

  it('os links apontam para as rotas do menu e os grupos aparecem', () => {
    const tela = abrir(['ADMINISTRADOR', 'USUARIO']);
    const tipos = links(tela).find((a) => a.textContent?.includes('Tipos de manejo'));
    expect(tipos?.getAttribute('href')).toBe('/cadastro/tipos-manejo');
    expect(tela.textContent).toContain('Cadastros');
    expect(tela.textContent).toContain('Minhas solicitações');
  });

  it('botao Sair encerra a sessao.', () => {
    const tela = abrir(['ADMINISTRADOR']);
    tela.querySelector<HTMLButtonElement>('button.sair')!.click();
    expect(auth.logout).toHaveBeenCalled();
  });


  it('botao Trocar senha abre o dialogo (RF06)', () => {
    const dialog = { open: vi.fn() };
    TestBed.configureTestingModule({
      imports: [ShellComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }, { provide: MatDialog, useValue: dialog }],
    });
    const fixture = TestBed.createComponent(ShellComponent);
    fixture.detectChanges();

    fixture.nativeElement.querySelector('button.trocar-senha').click();

    expect(dialog.open.mock.calls[0][0]).toBe(TrocarSenhaDialogComponent);
  });
});