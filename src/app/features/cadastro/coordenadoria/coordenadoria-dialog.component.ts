import { Component, inject, signal, viewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { ErroResponse } from '../../../core/models/erro.model';
import { CampoConfig } from '../../../shared/crud/campo-config.model';
import { CrudFormComponent } from '../../../shared/crud/crud-form.component';
import { MensagemService } from '../../../shared/ui/mensagem.service';
import { Coordenadoria } from './coordenadoria.model';
import { CoordenadoriaService, corpoDaCoordenadoria } from './coordenadoria.service';

export interface DadosCoordenadoriaDialog {
  oagId: number;
  oagSigla: string;
  item?: Coordenadoria | null; // preenchido = edicao; vazio = cadastro
}

export const CAMPOS_COORDENADORIA: CampoConfig[] = [
  { nome: 'nome', label: 'Nome do setor', tipo: 'texto', obrigatorio: true, maxLength: 150 },
  { nome: 'nomeado.nome', label: 'Nomeado - nome', tipo: 'texto', maxLength: 150 },
  { nome: 'nomeado.cargo', label: 'Nomeado - cargo', tipo: 'texto', maxLength: 100 },
  { nome: 'nomeado.email', label: 'Nomeado - e-mail', tipo: 'email', maxLength: 120 },
  { nome: 'nomeado.telefone', label: 'Nomeado - telefone', tipo: 'telefone' },
];

/** Mesmo comportamento do formulario generico: erro do back aparece no campo e o dialogo nao fecha. */
@Component({
  selector: 'app-coordenadoria-dialog',
  imports: [MatDialogModule, MatButtonModule, CrudFormComponent],
  template: `
    <h2 mat-dialog-title>{{ dados.item ? 'Editar' : 'Nova' }} coordenadoria — {{ dados.oagSigla }}</h2>
    <mat-dialog-content>
      <app-crud-form [campos]="campos" [valorInicial]="dados.item ?? null" />
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="false" [disabled]="salvando()">Cancelar</button>
      <button mat-flat-button (click)="salvar()" [disabled]="salvando()">Salvar</button>
    </mat-dialog-actions>
  `,
})
export class CoordenadoriaDialogComponent {
  protected readonly dados = inject<DadosCoordenadoriaDialog>(MAT_DIALOG_DATA);
  private readonly ref = inject<MatDialogRef<CoordenadoriaDialogComponent, boolean>>(MatDialogRef);
  private readonly servico = inject(CoordenadoriaService);
  private readonly mensagem = inject(MensagemService);

  protected readonly campos = CAMPOS_COORDENADORIA;
  protected readonly formulario = viewChild.required(CrudFormComponent);
  protected readonly salvando = signal(false);

  protected salvar(): void {
    const formulario = this.formulario();
    formulario.form.markAllAsTouched();
    if (formulario.form.invalid) {
      return;
    }
    const corpo = corpoDaCoordenadoria(formulario.valorParaEnvio());
    const { oagId, item } = this.dados;
    const pedido$ = item ? this.servico.atualizar(oagId, item.id, corpo) : this.servico.criar(oagId, corpo);

    this.salvando.set(true);
    this.ref.disableClose = true; // Esc e clique fora nao fecham enquanto salva
    pedido$.subscribe({
      next: () => {
        this.mensagem.sucesso(item ? 'Coordenadoria atualizada.' : 'Coordenadoria cadastrada.');
        this.ref.close(true);
      },
      error: (erro: HttpErrorResponse) => {
        this.salvando.set(false);
        this.ref.disableClose = false;
        const campos = (erro.error as Partial<ErroResponse> | null)?.campos;
        if (campos?.length) {
          formulario.aplicarErrosDoServidor(campos);
        }
      },
    });
  }
}