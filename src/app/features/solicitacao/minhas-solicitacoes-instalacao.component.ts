import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ConfirmacaoDialogComponent } from '../../shared/ui/confirmacao-dialog.component';
import { MensagemService } from '../../shared/ui/mensagem.service';
import { SolicitacaoInstalacaoDialogComponent } from './solicitacao-instalacao-dialog.component';
import { SolicitacaoInstalacao } from './solicitacao-instalacao.model';
import { nomesEquipamentos, SolicitacaoInstalacaoService } from './solicitacao-instalacao.service';
import { ROTULOS_STATUS_SOLICITACAO, StatusSolicitacao } from './solicitacao-uso.model';

/**
 * RF52 a RF54 (perfil USUARIO): pedir a instalacao de equipamentos e/ou softwares num ponto,
 * ver os proprios pedidos e, enquanto pendentes (RN19), editar ou cancelar.
 */
@Component({
  selector: 'app-minhas-solicitacoes-instalacao',
  imports: [DatePipe, MatButtonModule, MatIconModule],
  template: `
    <h2>Minhas solicitações de instalação</h2>
    <p class="ajuda">Peça a instalação de equipamentos ou softwares num ponto de monitoramento. Enquanto o pedido estiver pendente, você pode editar ou cancelar.</p>
    <div class="barra">
      <button mat-flat-button class="nova" (click)="abrirFormulario()">
        <mat-icon fontSet="material-symbols-outlined">add</mat-icon>
        Nova solicitação
      </button>
    </div>

    @if (carregando()) {
      <p>Carregando...</p>
    } @else if (lista().length === 0) {
      <p class="vazio">Você ainda não fez nenhuma solicitação de instalação.</p>
    } @else {
      <table class="tabela">
        <thead>
          <tr><th>Ponto</th><th>Equipamentos</th><th>Softwares</th><th>Situação</th><th>Justificativa</th><th>Pedido em</th><th></th></tr>
        </thead>
        <tbody>
          @for (s of lista(); track s.id) {
            <tr class="linha">
              <td>{{ s.pontoSigla }} — {{ s.pontoNome }}</td>
              <td>{{ equipamentos(s.equipamentos) }}</td>
              <td>{{ softwares(s) }}</td>
              <td>{{ rotulo(s.status) }}</td>
              <td>{{ s.justificativa ?? '—' }}</td>
              <td>{{ s.dataSolicitacao | date: 'dd/MM/yyyy HH:mm' }}</td>
              <td class="acoes">
                @if (s.status === 'PENDENTE') {
                  <button mat-icon-button class="editar" aria-label="Editar" (click)="abrirFormulario(s)">
                    <mat-icon fontSet="material-symbols-outlined">edit</mat-icon>
                  </button>
                  <button mat-icon-button class="cancelar" aria-label="Cancelar solicitação" (click)="cancelar(s)">
                    <mat-icon fontSet="material-symbols-outlined">event_busy</mat-icon>
                  </button>
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    }
  `,
  styles: `
    .barra { display: flex; gap: 16px; align-items: center; margin-bottom: 8px; }
    .ajuda { margin-top: 0; }
    .tabela { width: 100%; border-collapse: collapse; }
    .tabela th, .tabela td { border-bottom: 1px solid #c4c7c5; padding: 8px; text-align: left; vertical-align: top; }
    .acoes { text-align: right; white-space: nowrap; }
  `,
})
export class MinhasSolicitacoesInstalacaoComponent implements OnInit {
  private readonly servico = inject(SolicitacaoInstalacaoService);
  private readonly dialog = inject(MatDialog);
  private readonly mensagem = inject(MensagemService);

  protected readonly lista = signal<SolicitacaoInstalacao[]>([]);
  protected readonly carregando = signal(false);
  protected readonly equipamentos = nomesEquipamentos;

  ngOnInit(): void {
    this.recarregar();
  }

  protected rotulo(status: StatusSolicitacao): string {
    return ROTULOS_STATUS_SOLICITACAO[status] ?? status;
  }

  protected softwares(s: SolicitacaoInstalacao): string {
    return s.softwares?.length ? s.softwares.map((software) => software.nome).join(', ') : '—';
  }

  protected abrirFormulario(item?: SolicitacaoInstalacao): void {
    this.dialog
      .open(SolicitacaoInstalacaoDialogComponent, { data: { item: item ?? null }, width: '560px' })
      .afterClosed()
      .subscribe((salvou) => {
        if (salvou) {
          this.recarregar();
        }
      });
  }

  protected cancelar(item: SolicitacaoInstalacao): void {
    this.dialog
      .open(ConfirmacaoDialogComponent, {
        data: {
          titulo: 'Cancelar solicitação',
          mensagem: `Cancelar o pedido de instalação no ponto ${item.pontoSigla}?`,
          textoConfirmar: 'Cancelar pedido',
        },
      })
      .afterClosed()
      .subscribe((confirmou) => {
        if (!confirmou) {
          return;
        }
        this.servico.cancelar(item.id).subscribe({
          next: () => {
            this.mensagem.sucesso('Solicitação cancelada.');
            this.recarregar();
          },
          error: () => {}, // o erroInterceptor ja mostrou a mensagem
        });
      });
  }

  private recarregar(): void {
    this.carregando.set(true);
    this.servico.listar().subscribe({
      next: (lista) => {
        this.lista.set([...lista].sort((a, b) => b.id - a.id)); // mais recentes primeiro
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false),
    });
  }
}