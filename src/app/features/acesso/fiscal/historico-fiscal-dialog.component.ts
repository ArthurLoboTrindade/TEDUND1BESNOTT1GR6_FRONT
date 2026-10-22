import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { FiscalHistoricoService, HistoricoStatusFiscal, rotuloMotivo, rotuloStatus } from './fiscal-historico';
import { Fiscal } from './fiscal.model';

/** RF25: alteracoes de status do fiscal, da mais recente para a mais antiga (RF23 e RF24 geram as entradas). */
@Component({
  selector: 'app-historico-fiscal-dialog',
  imports: [DatePipe, MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Histórico de status — {{ dados.item.nome }}</h2>
    <mat-dialog-content>
      @if (carregando()) {
        <p>Carregando...</p>
      } @else if (entradas().length === 0) {
        <p class="vazio">Nenhuma alteração de status registrada.</p>
      } @else {
        <table class="tabela">
          <thead>
            <tr><th>Data</th><th>Status</th><th>Motivo</th><th>Descrição</th></tr>
          </thead>
          <tbody>
            @for (h of entradas(); track h.id) {
              <tr class="entrada">
                <td>{{ h.data | date: 'dd/MM/yyyy HH:mm' }}</td>
                <td>{{ status(h.statusAnterior) }} → {{ status(h.statusNovo) }}</td>
                <td>{{ motivo(h.motivo) }}</td>
                <td>{{ h.descricao ?? '—' }}</td>
              </tr>
            }
          </tbody>
        </table>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Fechar</button>
    </mat-dialog-actions>
  `,
  styles: `
    .tabela { width: 100%; border-collapse: collapse; }
    .tabela th, .tabela td { border-bottom: 1px solid #c4c7c5; padding: 6px 8px; text-align: left; vertical-align: top; }
  `,
})
export class HistoricoFiscalDialogComponent implements OnInit {
  protected readonly dados = inject<{ item: Fiscal }>(MAT_DIALOG_DATA);
  private readonly servico = inject(FiscalHistoricoService);

  protected readonly entradas = signal<HistoricoStatusFiscal[]>([]);
  protected readonly carregando = signal(true);
  protected readonly status = rotuloStatus;
  protected readonly motivo = rotuloMotivo;

  ngOnInit(): void {
    this.servico.listar(this.dados.item.id).subscribe({
      next: (lista) => {
        this.entradas.set([...lista].sort((a, b) => b.data.localeCompare(a.data))); // mais recente primeiro
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false), // o erroInterceptor ja mostrou a mensagem
    });
  }
}