import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MENU } from './menu';
import { ShellComponent } from './shell.component';

function abrir(): HTMLElement {
  TestBed.configureTestingModule({ imports: [ShellComponent], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(ShellComponent);
  fixture.detectChanges();
  return fixture.nativeElement;
}

function links(tela: HTMLElement): HTMLAnchorElement[] {
  return Array.from(tela.querySelectorAll<HTMLAnchorElement>('a[mat-list-item]'));
}

describe('ShellComponent', () => {
  it('mostra a barra com o nome do sistema', () => {
    expect(abrir().querySelector('.barra')?.textContent).toContain('SCMAF');
  });

  it('mostra um link para cada item do menu (perfis provisorios: os tres)', () => {
    expect(links(abrir()).length).toBe(MENU.length);
  });

  it('os links apontam para as rotas do menu e os grupos aparecem', () => {
    const tela = abrir();
    const tipos = links(tela).find((a) => a.textContent?.includes('Tipos de manejo'));
    expect(tipos?.getAttribute('href')).toBe('/cadastro/tipos-manejo');
    expect(tela.textContent).toContain('Cadastros');
    expect(tela.textContent).toContain('Minhas solicitações');
  });
});