import { Component, inject, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { map } from 'rxjs';
import { gruposDoMenu } from './menu';
import { AuthService } from '../core/auth/auth.service';
import { MatDialog } from '@angular/material/dialog';
import { TrocarSenhaDialogComponent } from './trocar-senha-dialog.component';

@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
  ],
  template: `
    <mat-toolbar class="barra">
      <button mat-icon-button aria-label="Abrir ou fechar o menu" (click)="menu.toggle()">
        <mat-icon fontSet="material-symbols-outlined">menu</mat-icon>
      </button>
      <span class="sigla">SCMAF</span>
      @if (!telaPequena()) {
        <span class="nome">Sistema de Controle e Monitoramento de Áreas Florestais</span>
      }
      <span class="espaco"></span>
      @if (!telaPequena()) {
        <span class="usuario">{{ auth.usuario()?.nome }}</span>
      }
      <button mat-button class="trocar-senha" (click)="trocarSenha()">
        <mat-icon fontSet="material-symbols-outlined">key</mat-icon>
        @if (!telaPequena()) { Trocar senha }
      </button>
      <button mat-button class="sair" (click)="sair()">
        <mat-icon fontSet="material-symbols-outlined">logout</mat-icon>
        Sair
      </button>  
    </mat-toolbar>

    <mat-sidenav-container class="corpo">
      <mat-sidenav
        #menu
        class="menu"
        [mode]="telaPequena() ? 'over' : 'side'"
        [opened]="!telaPequena()"
      >
        <mat-nav-list>
          @for (grupo of grupos(); track grupo.grupo) {
            <h3 matSubheader>{{ grupo.grupo }}</h3>
            @for (item of grupo.itens; track item.rota) {
              <a
                mat-list-item
                [routerLink]="'/' + item.rota"
                routerLinkActive
                #ativo="routerLinkActive"
                [activated]="ativo.isActive"
                (click)="telaPequena() && menu.close()"
              >
                <mat-icon matListItemIcon fontSet="material-symbols-outlined">{{ item.icone }}</mat-icon>
                <span matListItemTitle>{{ item.rotulo }}</span>
              </a>
            }
          }
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content class="conteudo">
        <router-outlet />
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: `
    :host { display: flex; flex-direction: column; height: 100dvh; }
    .barra { gap: 8px; background: var(--mat-sys-primary); color: var(--mat-sys-on-primary); }
    .barra button { color: inherit; }
    .sigla { font-weight: 500; }
    .nome { font-size: 14px; opacity: 0.85; margin-left: 8px; }
    .espaco { flex: 1; }
    .usuario { font-size: 14px; }
    .sair { color: inherit; }
    .corpo { flex: 1; }
    .menu { width: 260px; }
    .conteudo { padding: 16px 24px; }
  `,
})
export class ShellComponent {
  private readonly breakpoints = inject(BreakpointObserver);
  private readonly dialog = inject(MatDialog);
  protected readonly auth = inject(AuthService);
  protected readonly grupos = computed(() => gruposDoMenu(this.auth.perfis()));

  protected trocarSenha(): void {
    this.dialog.open(TrocarSenhaDialogComponent, { autoFocus: 'first-tabbable' });
  }
  
  /** RNF26: em tela estreita (tablet em pe) o menu vira gaveta por cima do conteudo. */
  protected readonly telaPequena = toSignal(
    this.breakpoints.observe('(max-width: 960px)').pipe(map((resultado) => resultado.matches)),
    { initialValue: false },
  );

  protected sair(): void {
    this.auth.logout().subscribe();
  }
}