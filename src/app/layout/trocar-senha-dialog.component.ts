import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AuthService } from '../core/auth/auth.service';
import { MensagemService } from '../shared/ui/mensagem.service';

export const MINIMO_SENHA = 8;
const MAXIMO_SENHA = 72;

function senhasIguais(grupo: AbstractControl): ValidationErrors | null {
  const nova = grupo.get('novaSenha')?.value;
  const confirmacao = grupo.get('confirmacao')?.value;
  return confirmacao && nova !== confirmacao ? { senhasDiferentes: true } : null;
}

/**
 * RF06: o usuario logado troca a propria senha.
 * Erro do back (422 senha atual incorreta, 400 campos): o erroInterceptor mostra a mensagem.
 */
@Component({
  selector: 'app-trocar-senha-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Trocar senha</h2>
    <form [formGroup]="form" (ngSubmit)="salvar()">
      <mat-dialog-content class="campos">
        <mat-form-field appearance="outline">
          <mat-label>Senha atual</mat-label>
          <input matInput type="password" formControlName="senhaAtual" autocomplete="current-password" />
          @if (form.controls.senhaAtual.hasError('required')) {
            <mat-error>Informe a senha atual.</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Nova senha</mat-label>
          <input matInput type="password" formControlName="novaSenha" autocomplete="new-password" />
          <mat-hint>Mínimo de {{ minimo }} caracteres.</mat-hint>
          @if (form.controls.novaSenha.hasError('required')) {
            <mat-error>Informe a nova senha.</mat-error>
          } @else if (form.controls.novaSenha.hasError('minlength')) {
            <mat-error>A nova senha precisa de ao menos {{ minimo }} caracteres.</mat-error>
          } @else if (form.controls.novaSenha.hasError('maxlength')) {
            <mat-error>A nova senha pode ter no máximo {{ maximo }} caracteres.</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Confirme a nova senha</mat-label>
          <input matInput type="password" formControlName="confirmacao" autocomplete="new-password" />
          @if (form.controls.confirmacao.hasError('required')) {
            <mat-error>Repita a nova senha.</mat-error>
          }
        </mat-form-field>
        @if (form.hasError('senhasDiferentes')) {
          <p class="aviso">A confirmação não confere com a nova senha.</p>
        }
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button type="button" [mat-dialog-close]="false">Cancelar</button>
        <button mat-flat-button type="submit" [disabled]="form.invalid || salvando()">
          {{ salvando() ? 'Salvando...' : 'Salvar' }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: `
    .campos { display: flex; flex-direction: column; gap: 4px; min-width: min(360px, 80vw); }
    .aviso { margin: 0; font-size: 12px; color: var(--mat-sys-error); }
  `,
})
export class TrocarSenhaDialogComponent {
  private readonly auth = inject(AuthService);
  private readonly mensagem = inject(MensagemService);
  private readonly ref = inject<MatDialogRef<TrocarSenhaDialogComponent, boolean>>(MatDialogRef);

  protected readonly minimo = MINIMO_SENHA;
  protected readonly maximo = MAXIMO_SENHA;
  protected readonly salvando = signal(false);

  protected readonly form = new FormGroup(
    {
      senhaAtual: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      novaSenha: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(MINIMO_SENHA), Validators.maxLength(MAXIMO_SENHA)],
      }),
      confirmacao: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    },
    { validators: senhasIguais },
  );

  protected salvar(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.salvando()) {
      return;
    }
    const { senhaAtual, novaSenha } = this.form.getRawValue();

    this.salvando.set(true);
    this.ref.disableClose = true; // Esc e clique fora nao fecham enquanto salva
    this.auth.trocarSenha(senhaAtual, novaSenha).subscribe({
      next: () => {
        this.mensagem.sucesso('Senha alterada.');
        this.ref.close(true);
      },
      error: () => {
        this.salvando.set(false);
        this.ref.disableClose = false;
      },
    });
  }
}