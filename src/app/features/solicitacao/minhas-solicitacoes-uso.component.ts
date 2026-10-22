import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ConfirmacaoDialogComponent } from '../../shared/ui/confirmacao-dialog.component';
import { MensagemService } from '../../shared/ui/mensagem.service';
import { SolicitacaoUsoDialogComponent } from './solicitacao-uso-dialog.component';
import { ROTULOS_STATUS_SOLICITACAO, SolicitacaoUso, StatusSolicitacao } from './solicitacao-uso.model';
import { dataBr, faixaHorario, SolicitacaoUsoService } from './solicitacao-uso.service';

/**
 * RF47 a RF51 (perfil USUARIO): pedir uso de um ponto, ver os proprios pedidos, editar ou
 * cancelar enquanto pendentes (RN19) e confirmar a liberacao depois de usar (RF51).
 */
@Component({
  selector: 'app-minhas-solicitacoes-uso',
  imports: [DatePipe, MatButtonModule, MatIconModule],
  template: `
    <h2>Minhas solicitações de uso</h2>
    <p class="ajuda">Peça o uso de um ponto de monitoramento em um dia e horário. Enquanto o pedido estiver pendente, você pode editar ou cancelar. Depois de usar um ponto aprovado, confirme a liberação.</p>
    <div class="barra">
      <button mat-flat-button class="nova" (click)="abrirFormulario()">
        <mat-icon fontSet="material-symbols-outlined">add</mat-icon>
        Nova solicitação
      </button>
    </div>

    @if (carregando()) {
      <p>Carregando...</p>
    } @else if (lista().length === 0) {
      <p class="vazio">Você ainda não fez nenhuma solicitação de uso.</p>
    } @else {
      <table class="tabela">
        <thead>
          <tr><th>Ponto</th><th>Data</th><th>Horário</th><th>Situação</th><th>Justificativa</th><th>Pedido em</th><th></th></tr>
        </thead>
        <tbody>
          @for (s of lista(); track s.id) {
            <tr class="linha">
              <td>{{ s.pontoSigla }} — {{ s.pontoNome }}</td>
              <td>{{ data(s.dataUso) }}</td>
              <td>{{ horario(s.horaInicio, s.horaFim) }}</td>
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
                @if (s.status === 'APROVADA') {
                  <button mat-stroked-button class="liberar" (click)="confirmarLiberacao(s)">
                    <mat-icon fontSet="material-symbols-outlined">task_alt</mat-icon>
                    Confirmar liberação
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
    .tabela th, .tabela td { border-bottom: 1px solid #c4c7c5; padding: 8px; text-align: left; }
    .acoes { text-align: right; white-space: nowrap; }
  `,
})
export class MinhasSolicitacoesUsoComponent implements OnInit {
  private readonly servico = inject(SolicitacaoUsoService);
  private readonly dialog = inject(MatDialog);
  private readonly mensagem = inject(MensagemService);

  protected readonly lista = signal<SolicitacaoUso[]>([]);
  protected readonly carregando = signal(false);
  protected readonly data = dataBr;
  protected readonly horario = faixaHorario;

  ngOnInit(): void {
    this.recarregar();
  }

  protected rotulo(status: StatusSolicitacao): string {
    return ROTULOS_STATUS_SOLICITACAO[status] ?? status;
  }

  protected abrirFormulario(item?: SolicitacaoUso): void {
    this.dialog
      .open(SolicitacaoUsoDialogComponent, { data: { item: item ?? null }, width: '520px' })
      .afterClosed()
      .subscribe((salvou) => {
        if (salvou) {
          this.recarregar();
        }
      });
  }

  protected cancelar(item: SolicitacaoUso): void {
    this.confirmarEExecutar(
      'Cancelar solicitação',
      `Cancelar o pedido de uso do ponto ${item.pontoSigla} em ${dataBr(item.dataUso)}?`,
      'Cancelar pedido',
      () => this.servico.cancelar(item.id),
      'Solicitação cancelada.',
    );
  }

  /** RF51 + RN13: o ponto volta a ficar disponivel. */
  protected confirmarLiberacao(item: SolicitacaoUso): void {
    this.confirmarEExecutar(
      'Confirmar liberação',
      `Confirmar que você terminou de usar o ponto ${item.pontoSigla}? Ele volta a ficar disponível.`,
      'Confirmar',
      () => this.servico.confirmarLiberacao(item.id),
      'Liberação confirmada. O ponto voltou a ficar disponível.',
    );
  }

  private confirmarEExecutar(
    titulo: string,
    mensagem: string,
    textoConfirmar: string,
    acao: () => import('rxjs').Observable<void>,
    sucesso: string,
  ): void {
    this.dialog
      .open(ConfirmacaoDialogComponent, { data: { titulo, mensagem, textoConfirmar } })
      .afterClosed()
      .subscribe((confirmou) => {
        if (!confirmou) {
          return;
        }
        acao().subscribe({
          next: () => {
            this.mensagem.sucesso(sucesso);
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