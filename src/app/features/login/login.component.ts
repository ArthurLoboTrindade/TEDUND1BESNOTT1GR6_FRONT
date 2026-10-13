import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AuthService } from '../../core/auth/auth.service';

/**
 * Login e senha do back (usuario no PostgreSQL, SEC-1).
 * Erro de login: o erroInterceptor mostra a mensagem do back ("Login ou senha invalidos.").
 */
@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  template: `
    <main class="fundo">
      <mat-card class="cartao" appearance="outlined">
        <mat-card-header>
          <mat-card-title>SCMAF</mat-card-title>
          <mat-card-subtitle
            >Sistema de Controle e Monitoramento de Áreas Florestais</mat-card-subtitle
          >
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="entrar()" class="formulario">
            <mat-form-field appearance="outline">
              <mat-label>Login (e-mail)</mat-label>
              <input matInput formControlName="login" autocomplete="username" />
              @if (form.controls.login.hasError('required')) {
                <mat-error>Informe o login.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Senha</mat-label>
              <input
                matInput
                type="password"
                formControlName="senha"
                autocomplete="current-password"
              />
              @if (form.controls.senha.hasError('required')) {
                <mat-error>Informe a senha.</mat-error>
              }
            </mat-form-field>

            <button mat-flat-button type="submit" [disabled]="entrando()">
              {{ entrando() ? 'Entrando...' : 'Entrar' }}
            </button>
          </form>
        </mat-card-content>
      </mat-card>
    </main>
  `,
  styles: `
    .fundo {
      min-height: 100dvh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      box-sizing: border-box;
      background: var(--mat-sys-surface-container);
    }
    .cartao {
      width: 100%;
      max-width: 400px;
    }
    .formulario {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin-top: 16px;
    }
  `,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly entrando = signal(false);

  protected readonly form = new FormGroup({
    login: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    senha: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  protected entrar(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.entrando()) {
      return;
    }
    const { login, senha } = this.form.getRawValue();

    this.entrando.set(true);
    this.auth.login(login.trim(), senha).subscribe({
      next: () => void this.router.navigateByUrl(this.auth.paginaInicial()),
      error: () => {
        this.entrando.set(false);
        this.form.controls.senha.reset();
      },
    });
  }
}