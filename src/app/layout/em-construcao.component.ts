import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

/** Tela provisoria para os itens do menu que ainda nao tem tela. */
@Component({
  selector: 'app-em-construcao',
  imports: [MatIconModule],
  template: `
    <div class="aviso">
      <mat-icon fontSet="material-symbols-outlined">construction</mat-icon>
      <h2>Em construção</h2>
      <p>A tela <strong>{{ caminho }}</strong> ainda está sendo feita.</p>
    </div>
  `,
  styles: `
    .aviso { text-align: center; margin-top: 64px; color: var(--mat-sys-on-surface-variant); }
    .aviso mat-icon { font-size: 48px; width: 48px; height: 48px; }
  `,
})
export class EmConstrucaoComponent {
  protected readonly caminho = inject(Router).url;
}