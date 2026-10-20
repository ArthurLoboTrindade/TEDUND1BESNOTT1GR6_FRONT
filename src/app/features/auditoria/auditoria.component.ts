import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { OpcaoCampo } from '../../shared/crud/campo-config.model';
import { CrudService } from '../../shared/crud/crud.service';
import { ACOES_AUDITORIA, AcaoAuditoria, FiltroAuditoria, LogAuditoria } from './auditoria.model';
import { AuditoriaService, resumirValores } from './auditoria.service';

function filtroVazio(): FiltroAuditoria {
  return { inicio: null, fim: null, usuarioId: null, entidade: null, acao: null };
}

/**
 * RF29: consulta dos logs de auditoria. So leitura (RNF22): sem editar, inativar ou excluir.
 * Tela propria porque a tabela generica tem acoes de edicao e nao tem filtro de data.
 */
@Component({
  selector: 'app-auditoria',
  imports: [DatePipe, FormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <h2>Auditoria</h2>
    <p class="ajuda">Quem fez o quê, quando e de onde. Somente leitura: o log não pode ser alterado nem excluído.</p>

    <form class="filtros" (ngSubmit)="filtrar()">
      <mat-form-field appearance="outline">
        <mat-label>De</mat-label>
        <input matInput type="date" name="inicio" [(ngModel)]="filtro.inicio" />
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Até</mat-label>
        <input matInput type="date" name="fim" [(ngModel)]="filtro.fim" />
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Usuário</mat-label>
        <mat-select name="usuarioId" [(ngModel)]="filtro.usuarioId">
          <mat-option [value]="null">Todos</mat-option>
          @for (u of usuarios(); track u.valor) {
            <mat-option [value]="u.valor">{{ u.label }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Entidade</mat-label>
        <input matInput name="entidade" [(ngModel)]="filtro.entidade" placeholder="ex.: PontoMonitoramento" />
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Ação</mat-label>
        <mat-select name="acao" [(ngModel)]="filtro.acao">
          <mat-option [value]="null">Todas</mat-option>
          @for (a of acoes; track a.valor) {
            <mat-option [value]="a.valor">{{ a.label }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
      <button mat-flat-button type="submit" class="filtrar">Filtrar</button>
      <button mat-button type="button" class="limpar" (click)="limpar()">Limpar</button>
    </form>

    @if (carregando()) {
      <p>Carregando...</p>
    } @else if (logs().length === 0) {
      <p class="vazio">Nenhum registro encontrado.</p>
    } @else {
      <table class="tabela">
        <thead>
          <tr>
            <th>Data e hora</th><th>Usuário</th><th>IP</th><th>Ação</th><th>Entidade</th><th>Valor anterior</th><th>Valor novo</th>
          </tr>
        </thead>
        <tbody>
          @for (log of logs(); track log.id) {
            <tr class="linha">
              <td>{{ log.dataHora | date: 'dd/MM/yyyy HH:mm:ss' }}</td>
              <td>{{ nomeDoUsuario(log.usuarioId) }}</td>
              <td>{{ log.ip ?? '—' }}</td>
              <td>{{ rotuloDaAcao(log.acao) }}</td>
              <td>{{ log.entidade ? log.entidade + ' #' + log.entidadeId : '—' }}</td>
              <td class="valores">{{ resumir(log.valorAnterior) }}</td>
              <td class="valores">{{ resumir(log.valorNovo) }}</td>
            </tr>
          }
        </tbody>
      </table>
      <div class="paginacao">
        <button mat-button type="button" class="anterior" [disabled]="pagina() === 0" (click)="irPara(pagina() - 1)">Anterior</button>
        <span>Página {{ pagina() + 1 }} de {{ totalPaginas() }} ({{ totalElementos() }} registros)</span>
        <button mat-button type="button" class="proxima" [disabled]="pagina() + 1 >= totalPaginas()" (click)="irPara(pagina() + 1)">Próxima</button>
      </div>
    }
  `,
  styles: `
    .filtros { display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; }
    .ajuda { margin-top: 0; }
    .tabela { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    .tabela th, .tabela td { border-bottom: 1px solid #c4c7c5; padding: 6px 8px; text-align: left; vertical-align: top; }
    .valores { max-width: 280px; word-break: break-word; }
    .paginacao { display: flex; align-items: center; gap: 12px; justify-content: flex-end; margin-top: 8px; }
  `,
})
export class AuditoriaComponent implements OnInit {
  private readonly servico = inject(AuditoriaService);
  private readonly crud = inject(CrudService);

  protected readonly acoes = ACOES_AUDITORIA;
  protected readonly resumir = resumirValores;
  protected readonly usuarios = signal<OpcaoCampo[]>([]);
  protected readonly logs = signal<LogAuditoria[]>([]);
  protected readonly pagina = signal(0);
  protected readonly totalPaginas = signal(0);
  protected readonly totalElementos = signal(0);
  protected readonly carregando = signal(false);

  protected filtro: FiltroAuditoria = filtroVazio();

  ngOnInit(): void {
    this.crud.opcoes({ endpoint: '/api/usuarios', label: 'nome' }).subscribe({
      next: (opcoes) => this.usuarios.set(opcoes),
      error: () => {}, // o erroInterceptor ja mostrou a mensagem; a lista mostra o id
    });
    this.buscar(0);
  }

  protected filtrar(): void {
    this.buscar(0);
  }

  protected limpar(): void {
    this.filtro = filtroVazio();
    this.buscar(0);
  }

  protected irPara(pagina: number): void {
    this.buscar(pagina);
  }

  protected nomeDoUsuario(id: number | null): string {
    if (id === null) {
      return '—';
    }
    return String(this.usuarios().find((u) => u.valor === id)?.label ?? `#${id}`);
  }

  protected rotuloDaAcao(acao: AcaoAuditoria): string {
    return this.acoes.find((a) => a.valor === acao)?.label ?? acao;
  }

  private buscar(pagina: number): void {
    this.carregando.set(true);
    this.servico.consultar(this.filtro, pagina).subscribe({
      next: (resultado) => {
        this.logs.set(resultado.conteudo);
        this.pagina.set(resultado.pagina);
        this.totalPaginas.set(resultado.totalPaginas);
        this.totalElementos.set(resultado.totalElementos);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false), // ex.: inicio depois do fim → 422, mensagem pelo interceptor
    });
  }
}