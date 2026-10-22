import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ConfirmacaoDialogComponent } from '../../shared/ui/confirmacao-dialog.component';
import { MensagemService } from '../../shared/ui/mensagem.service';
import { ConcluirInstalacaoDialogComponent } from './concluir-instalacao-dialog.component';
import { ReprovarDialogComponent } from './reprovar-dialog.component';
import { SolicitacaoInstalacao } from './solicitacao-instalacao.model';
import { nomesEquipamentos, SolicitacaoInstalacaoService } from './solicitacao-instalacao.service';

/**
 * RF42 a RF45 (perfil COLABORADOR): pedidos de instalacao dos pontos da UC do fiscal (RN17, no back).
 * Pendentes: aprovar ou reprovar. Aprovadas: concluir a instalacao, que incorpora os itens ao ponto.
 */
@Component({
  selector: 'app-solicitacoes-instalacao-colaborador',
  imports: [DatePipe, MatButtonModule, MatIconModule],
  template: `
    <h2>Solicitações de instalação</h2>
    <p class="ajuda">Aprove ou reprove os pedidos. Depois de instalar, conclua: os equipamentos e softwares passam a fazer parte do ponto.</p>

    <h3>Pendentes</h3>
    @if (pendentes().length === 0) {
      <p class="vazio-pendentes">Nenhuma solicitação pendente.</p>
    } @else {
      <table class="tabela">
        <thead>
          <tr><th>Ponto</th><th>Solicitante</th><th>Equipamentos</th><th>Softwares</th><th>Pedido em</th><th></th></tr>
        </thead>
        <tbody>
          @for (s of pendentes(); track s.id) {
            <tr class="pendente">
              <td>{{ s.pontoSigla }} — {{ s.pontoNome }}</td>
              <td>{{ s.solicitanteNome }}</td>
              <td>{{ equipamentos(s.equipamentos) }}</td>
              <td>{{ softwares(s) }}</td>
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

    <h3>Aprovadas, aguardando instalação</h3>
    @if (aprovadas().length === 0) {
      <p class="vazio-aprovadas">Nenhuma instalação aguardando.</p>
    } @else {
      <table class="tabela">
        <thead>
          <tr><th>Ponto</th><th>Solicitante</th><th>Equipamentos</th><th>Softwares</th><th>Pedido em</th><th></th></tr>
        </thead>
        <tbody>
          @for (s of aprovadas(); track s.id) {
            <tr class="aprovada">
              <td>{{ s.pontoSigla }} — {{ s.pontoNome }}</td>
              <td>{{ s.solicitanteNome }}</td>
              <td>{{ equipamentos(s.equipamentos) }}</td>
              <td>{{ softwares(s) }}</td>
              <td>{{ s.dataSolicitacao | date: 'dd/MM/yyyy HH:mm' }}</td>
              <td class="acoes">
                <button mat-stroked-button class="concluir" (click)="concluir(s)">
                  <mat-icon fontSet="material-symbols-outlined">task_alt</mat-icon>
                  Concluir instalação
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
    .tabela { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
    .tabela th, .tabela td { border-bottom: 1px solid #c4c7c5; padding: 8px; text-align: left; vertical-align: top; }
    .acoes { text-align: right; white-space: nowrap; }
  `,
})
export class SolicitacoesInstalacaoColaboradorComponent implements OnInit {
  private readonly servico = inject(SolicitacaoInstalacaoService);
  private readonly dialog = inject(MatDialog);
  private readonly mensagem = inject(MensagemService);

  protected readonly pendentes = signal<SolicitacaoInstalacao[]>([]);
  protected readonly aprovadas = signal<SolicitacaoInstalacao[]>([]);
  protected readonly equipamentos = nomesEquipamentos;

  ngOnInit(): void {
    this.recarregar();
  }

  protected softwares(s: SolicitacaoInstalacao): string {
    return s.softwares?.length ? s.softwares.map((software) => software.nome).join(', ') : '—';
  }

  private resumo(s: SolicitacaoInstalacao): string {
    return `${s.pontoSigla} para ${s.solicitanteNome} (equipamentos: ${nomesEquipamentos(s.equipamentos)}; softwares: ${this.softwares(s)})`;
  }

  /** RF43. Ponto inativo: o back responde 422 e a mensagem aparece pelo interceptor. */
  protected aprovar(s: SolicitacaoInstalacao): void {
    this.dialog
      .open(ConfirmacaoDialogComponent, {
        data: { titulo: 'Aprovar solicitação', mensagem: `Aprovar a instalação de ${this.resumo(s)}?`, textoConfirmar: 'Aprovar' },
      })
      .afterClosed()
      .subscribe((confirmou) => {
        if (!confirmou) {
          return;
        }
        this.servico.aprovar(s.id).subscribe({
          next: () => {
            this.mensagem.sucesso('Solicitação aprovada. Aguardando a instalação.');
            this.recarregar();
          },
          error: () => this.recarregar(),
        });
      });
  }

  /** RF45 + RN14. */
  protected reprovar(s: SolicitacaoInstalacao): void {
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

  /** RF44: as especies de cada software vem do dialogo, na ordem da solicitacao. */
  protected concluir(s: SolicitacaoInstalacao): void {
    this.dialog
      .open(ConcluirInstalacaoDialogComponent, { data: { solicitacao: s }, width: '560px' })
      .afterClosed()
      .subscribe((especiesPorSoftware?: string[][]) => {
        if (!especiesPorSoftware) {
          return;
        }
        this.servico.concluir(s.id, especiesPorSoftware).subscribe({
          next: () => {
            this.mensagem.sucesso('Instalação concluída. Os itens foram incorporados ao ponto.');
            this.recarregar();
          },
          error: () => this.recarregar(),
        });
      });
  }

  private recarregar(): void {
    this.servico.pendentes().subscribe({ next: (lista) => this.pendentes.set(lista), error: () => {} });
    this.servico.aprovadas().subscribe({ next: (lista) => this.aprovadas.set(lista), error: () => {} });
  }
}