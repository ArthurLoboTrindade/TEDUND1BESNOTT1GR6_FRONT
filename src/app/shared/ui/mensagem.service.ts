import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({ providedIn: 'root' })
export class MensagemService {
  private readonly snackBar = inject(MatSnackBar);

  sucesso(texto: string): void {
    this.snackBar.open(texto, 'Fechar', { duration: 4000 });
  }

  erro(texto: string): void {
    this.snackBar.open(texto, 'Fechar', { duration: 6000 });
  }
}