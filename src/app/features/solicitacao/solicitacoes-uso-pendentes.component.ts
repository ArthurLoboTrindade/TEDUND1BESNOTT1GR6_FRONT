import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ConfirmacaoDialogComponent } from '../../shared/ui/confirmacao-dialog.component';
import { MensagemService } from '../../shared/ui/mensagem.service';
import { ReprovarDialogComponent } from './reprovar-dialog.component';
import { SolicitacaoUso } from './solicitacao-uso.model';
import { dataBr, faixaHorario, SolicitacaoUsoService } from './solicitacao-uso.service';

/**
 * RF39 a RF41 (perfil COLABORADOR): pedidos de uso pendentes, para aprovar ou reprovar.
 * Aprovar deixa o ponto indisponivel ate o usuario confirmar a liberacao (RN13, RF51).
 */
@Component({
  selector: 'app-solicitacoes-uso-pendentes',
  imports: [DatePipe, MatButtonModule, MatIconModule],
  template: `
    <h2>Solicitações de uso pendentes</h2>
    <p class="ajuda">Aprove ou reprove os pedidos de uso dos pontos. Ao aprovar, o ponto fica indisponível até o usuário confirmar a liberação.</p>

    @if (carregando()) {
      <p>Carregando...</p>
    } @else if (lista().length === 0) {
      <p class="vazio">Nenhuma solicitação pendente.</p>
    } @else {
      <table class="tabela">
        <thead>
          <tr><th>Ponto</th><th>Solicitante</th><th>Data</th><th>Horário</th><th>Pedido em</th><th></th></tr>
        </thead>
        <tbody>
          @for (s of lista(); track s.id) {
            <tr class="linha">
              <td>{{ s.pontoSigla }} — {{ s.pontoNome }}</td>
              <td>{{ s.solicitanteNome }}</td>
              <td>{{ data(s.dataUso) }}</td>
              <td>{{ horario(s.horaInicio, s.horaFim) }}</td>
              <td>{{ s.dataSolicitacao | date: 'dd/MM/yyyy HH:mm' }}</td>
              <td class="acoes">
                <button mat-icon-button class="aprovar" aria-label="Aprovar" (click)="aprovar(s)">
                  <mat-icon fontSet="material-symbols-outlined">check_circle</mat-icon>
                </button>
                <button mat-icon-button class="reprovar" aria-label="Reprovar" (click)="reprovar(s)">
                  <mat-icon fontSet="material-symbols-outlined">cancel</mat-icon>
                </button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    }
  `,
  styles: `
    .ajuda { margin-top: 0; }
    .tabela { width: 100%; border-collapse: collapse; }
    .tabela th, .tabela td { border-bottom: 1px solid #c4c7c5; padding: 8px; text-align: left; }
    .acoes { text-align: right; white-space: nowrap; }
  `,
})
export class SolicitacoesUsoPendentesComponent implements OnInit {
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

  private resumo(s: SolicitacaoUso): string {
    return `${s.pontoSigla} para ${s.solicitanteNome} em ${dataBr(s.dataUso)}, das ${faixaHorario(s.horaInicio, s.horaFim)}`;
  }

  protected aprovar(s: SolicitacaoUso): void {
    this.dialog
      .open(ConfirmacaoDialogComponent, {
        data: {
          titulo: 'Aprovar solicitação',
          mensagem: `Aprovar o uso de ${this.resumo(s)}? O ponto ficará indisponível até a liberação.`,
          textoConfirmar: 'Aprovar',
        },
      })
      .afterClosed()
      .subscribe((confirmou) => {
        if (!confirmou) {
          return;
        }
        this.servico.aprovar(s.id).subscribe({
          next: () => {
            this.mensagem.sucesso('Solicitação aprovada. O ponto ficou indisponível.');
            this.recarregar();
          },
          error: () => this.recarregar(), // ex.: RN11/RN12 (422): a mensagem vem do interceptor
        });
      });
  }

  protected reprovar(s: SolicitacaoUso): void {
    this.dialog
      .open(ReprovarDialogComponent, { data: { resumo: this.resumo(s) }, width: '480px' })
      .afterClosed()
      .subscribe((justificativa?: string) => {
        if (!justificativa) {
          return;
        }
        this.servico.reprovar(s.id, justificativa).subscribe({
          next: () => {
            this.mensagem.sucesso('Solicitação reprovada.');
            this.recarregar();
          },
          error: () => {},
        });
      });
  }

  private recarregar(): void {
    this.carregando.set(true);
    this.servico.pendentes().subscribe({
      next: (lista) => {
        this.lista.set(lista);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false),
    });
  }
}