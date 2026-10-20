import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { OpcaoCampo } from '../../../shared/crud/campo-config.model';
import { CrudService } from '../../../shared/crud/crud.service';
import { ConfirmacaoDialogComponent } from '../../../shared/ui/confirmacao-dialog.component';
import { MensagemService } from '../../../shared/ui/mensagem.service';
import { CoordenadoriaDialogComponent } from './coordenadoria-dialog.component';
import { Coordenadoria } from './coordenadoria.model';
import { CoordenadoriaService, URL_ORGAOS_GESTORES } from './coordenadoria.service';

/**
 * RF08: incluir, alterar e remover coordenadorias de um OAG. Tela propria porque no back
 * elas ficam dentro do OAG (lista sem paginacao, sem inativar). O formulario e o generico.
 */
@Component({
  selector: 'app-coordenadorias',
  imports: [MatFormFieldModule, MatSelectModule, MatButtonModule, MatIconModule],
  template: `
    <h2>Coordenadorias</h2>
    <p class="ajuda">Coordenadorias são setores de um órgão gestor. Escolha o órgão para ver e editar as dele.</p>
    <div class="barra">
      <mat-form-field appearance="outline">
        <mat-label>Órgão gestor</mat-label>
        <mat-select [value]="oagId()" (selectionChange)="escolher($event.value)">
          @for (opcao of oags(); track opcao.valor) {
            <mat-option [value]="opcao.valor">{{ opcao.label }}{{ opcao.inativa ? ' (inativo)' : '' }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
      <button mat-flat-button class="nova" (click)="abrirFormulario()" [disabled]="oagId() === null">
        <mat-icon fontSet="material-symbols-outlined">add</mat-icon>
        Nova coordenadoria
      </button>
    </div>

    @if (oagId() !== null) {
      @if (carregando()) {
        <p>Carregando...</p>
      } @else if (lista().length === 0) {
        <p class="vazio">Nenhuma coordenadoria neste órgão.</p>
      } @else {
        <table class="tabela">
          <thead>
            <tr><th>Setor</th><th>Nomeado</th><th>Cargo</th><th>Contato</th><th></th></tr>
          </thead>
          <tbody>
            @for (c of lista(); track c.id) {
              <tr class="linha">
                <td>{{ c.nome }}</td>
                <td>{{ c.nomeado?.nome ?? '—' }}</td>
                <td>{{ c.nomeado?.cargo ?? '—' }}</td>
                <td>{{ c.nomeado?.email ?? '' }} {{ c.nomeado?.telefone ?? '' }}</td>
                <td class="acoes">
                  <button mat-icon-button class="editar" aria-label="Editar" (click)="abrirFormulario(c)">
                    <mat-icon fontSet="material-symbols-outlined">edit</mat-icon>
                  </button>
                  <button mat-icon-button class="remover" aria-label="Remover" (click)="remover(c)">
                    <mat-icon fontSet="material-symbols-outlined">delete</mat-icon>
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    }
  `,
  styles: `
    .barra { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
    .ajuda { margin-top: 0; }
    .tabela { width: 100%; border-collapse: collapse; }
    .tabela th, .tabela td { border-bottom: 1px solid #c4c7c5; padding: 8px; text-align: left; }
    .acoes { text-align: right; white-space: nowrap; }
  `,
})
export class CoordenadoriasComponent implements OnInit {
  private readonly crud = inject(CrudService);
  private readonly servico = inject(CoordenadoriaService);
  private readonly dialog = inject(MatDialog);
  private readonly mensagem = inject(MensagemService);

  protected readonly oags = signal<OpcaoCampo[]>([]);
  protected readonly oagId = signal<number | null>(null);
  protected readonly lista = signal<Coordenadoria[]>([]);
  protected readonly carregando = signal(false);

  ngOnInit(): void {
    this.crud.opcoes({ endpoint: URL_ORGAOS_GESTORES, label: 'sigla' }).subscribe({
      next: (opcoes) => this.oags.set(opcoes),
      error: () => {}, // o erroInterceptor ja mostrou a mensagem
    });
  }

  protected escolher(id: number): void {
    this.oagId.set(id);
    this.recarregar();
  }

  protected abrirFormulario(item?: Coordenadoria): void {
    const oagId = this.oagId();
    if (oagId === null) {
      return;
    }
    const oagSigla = String(this.oags().find((o) => o.valor === oagId)?.label ?? '');
    this.dialog
      .open(CoordenadoriaDialogComponent, { data: { oagId, oagSigla, item: item ?? null }, width: '520px' })
      .afterClosed()
      .subscribe((salvou) => {
        if (salvou) {
          this.recarregar();
        }
      });
  }

  protected remover(item: Coordenadoria): void {
    const oagId = this.oagId();
    if (oagId === null) {
      return;
    }
    this.dialog
      .open(ConfirmacaoDialogComponent, {
        data: { titulo: 'Remover coordenadoria', mensagem: `Remover a coordenadoria "${item.nome}"?`, textoConfirmar: 'Remover' },
      })
      .afterClosed()
      .subscribe((confirmou) => {
        if (!confirmou) {
          return;
        }
        this.servico.remover(oagId, item.id).subscribe({
          next: () => {
            this.mensagem.sucesso('Coordenadoria removida.');
            this.recarregar();
          },
          error: () => {},
        });
      });
  }

  private recarregar(): void {
    const oagId = this.oagId();
    if (oagId === null) {
      return;
    }
    this.carregando.set(true);
    this.servico.listar(oagId).subscribe({
      next: (lista) => {
        this.lista.set(lista);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false),
    });
  }
}