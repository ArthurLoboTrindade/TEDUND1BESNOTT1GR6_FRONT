   import { Component, computed, inject, input, OnInit, output, signal } from '@angular/core';
   import { DatePipe } from '@angular/common';
   import { MatTableModule } from '@angular/material/table';
   import { MatPaginatorIntl,MatPaginatorModule,PageEvent } from '@angular/material/paginator';
   import { MatFormFieldModule } from '@angular/material/form-field';
   import { MatInputModule } from '@angular/material/input';
   import { MatSelectModule } from '@angular/material/select';
   import { MatButtonModule } from '@angular/material/button';
   import { MatDialog } from '@angular/material/dialog';
   import { filter, map, Observable, switchMap } from 'rxjs';
   import { EntidadeBase } from '../../core/models/entidade-base.model';
   import { MensagemService } from '../ui/mensagem.service';
   import { ConfirmacaoDialogComponent, DadosConfirmacao } from '../ui/confirmacao-dialog.component';
   import { DadosInativarDialog, InativarDialogComponent } from '../ui/inativar-dialog.component';
   import { AcaoExtraConfig, CrudConfig, OpcaoCampo, OrigemOpcoes } from './campo-config.model';
   import { CrudService, DadosInativacao, Filtros, TAMANHO_PAGINA_PADRAO } from './crud.service';
   import { PaginadorPtBr } from '../ui/paginador-pt-br';

   @Component({
     selector: 'app-crud-table',
     imports: [
       DatePipe,
       MatTableModule,
       MatPaginatorModule,
       MatFormFieldModule,
       MatInputModule,
       MatSelectModule,
       MatButtonModule,
     ],
     providers:[{provide: MatPaginatorIntl, useClass: PaginadorPtBr}],
     template: `
       <h2>{{ config().titulo }}</h2>

       @if (config().filtros?.length) {
         <div class="filtros">
           @for (filtro of config().filtros ?? []; track filtro.campo) {
             @if (filtro.tipo === 'status') {
               <mat-form-field appearance="outline">
                 <mat-label>{{ filtro.label }}</mat-label>
                 <mat-select
                   [value]="filtros()[filtro.campo] ?? null"
                   (selectionChange)="alterarFiltro(filtro.campo, $event.value)"
                 >
                   <mat-option [value]="null">Todos</mat-option>
                   <mat-option value="ATIVO">Ativo</mat-option>
                   <mat-option value="INATIVO">Inativo</mat-option>
                 </mat-select>
               </mat-form-field>
             } @else if (filtro.tipo === 'selecao') {
               <mat-form-field appearance="outline">
                 <mat-label>{{ filtro.label }}</mat-label>
                 <mat-select
                   [value]="filtros()[filtro.campo] ?? null"
                   (selectionChange)="alterarFiltro(filtro.campo, $event.value)"
                 >
                   <mat-option [value]="null">Todos</mat-option>
                   @for (opcao of opcoesFiltro()[filtro.campo] ?? []; track opcao.valor) {
                     <mat-option [value]="opcao.valor">{{ opcao.label }}{{ opcao.inativa ? ' (inativa)' : '' }}</mat-option>
                   }
                 </mat-select>
               </mat-form-field>
             } @else {
               <mat-form-field appearance="outline">
                 <mat-label>{{ filtro.label }}</mat-label>
                 <input
                   matInput
                   [value]="filtros()[filtro.campo] ?? ''"
                   (input)="alterarFiltro(filtro.campo, $any($event.target).value)"
                   (keyup.enter)="filtrar()"
                 />
               </mat-form-field>
             }
           }
           <button mat-flat-button (click)="filtrar()">Filtrar</button>
           <button mat-button (click)="limpar()">Limpar</button>
         </div>
       }

       <table mat-table [dataSource]="itens()">
         @for (coluna of config().colunas; track coluna.campo) {
           <ng-container [matColumnDef]="coluna.campo">
             <th mat-header-cell *matHeaderCellDef>{{ coluna.label }}</th>
             <td mat-cell *matCellDef="let item">
               @switch (coluna.tipo) {
                 @case ('status') {
                   <span class="status" [class.inativo]="valor(item, coluna.campo) === 'INATIVO'">
                     {{ valor(item, coluna.campo) === 'INATIVO' ? 'Inativo' : 'Ativo' }}
                   </span>
                 }
                 @case ('data') {
                   {{ $any(valor(item, coluna.campo)) | date: 'dd/MM/yyyy' }}
                 }
                 @default {
                   {{ valor(item, coluna.campo) }}
                 }
               }
             </td>
           </ng-container>
         }

         <ng-container matColumnDef="acoes">
           <th mat-header-cell *matHeaderCellDef>Ações</th>
           <td mat-cell *matCellDef="let item" class="acoes">
             <button mat-button (click)="editar.emit(item)">Editar</button>
             @if (item.status === 'INATIVO') {
               <button mat-button (click)="reativar(item)">Reativar</button>
             } @else {
               <button mat-button (click)="inativar(item)">Inativar</button>
             }
             @for (acao of config().acoesExtras ?? []; track acao.rotulo) {
               <button mat-button class="acao-extra" (click)="abrirExtra(acao, item)">{{ acao.rotulo }}</button>
             }
             <button mat-button (click)="excluir(item)">Excluir</button>
           </td>
         </ng-container>

         <tr mat-header-row *matHeaderRowDef="colunasExibidas()"></tr>
         <tr mat-row *matRowDef="let item; columns: colunasExibidas()"></tr>
         <tr class="mat-row" *matNoDataRow>
           <td class="mat-cell vazio" [attr.colspan]="colunasExibidas().length">
             {{ carregando() ? 'Carregando...' : 'Nenhum registro encontrado.' }}
           </td>
         </tr>
       </table>

       <mat-paginator
         [length]="total()"
         [pageIndex]="pagina()"
         [pageSize]="tamanho()"
         [pageSizeOptions]="[10, 20, 50]"
         (page)="mudarPagina($event)"
       />
     `,
     styles: `
       :host { display: block; }
       table { width: 100%; }
       .status {
         padding: 2px 10px;
         border-radius: 12px;
         font-size: 12px;
         background: var(--mat-sys-primary-container);
         color: var(--mat-sys-on-primary-container);
       }
       .status.inativo {
         background: var(--mat-sys-surface-variant);
         color: var(--mat-sys-on-surface-variant);
       }
       .vazio { padding: 16px; text-align: center; }
       .filtros { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin-bottom: 8px; }
       .acoes { white-space: nowrap; }
     `,
   })
   export class CrudTableComponent<T extends EntidadeBase> implements OnInit {
     private readonly crud = inject(CrudService);
     private readonly dialog = inject(MatDialog);
     private readonly mensagem = inject(MensagemService);

     readonly config = input.required<CrudConfig<T>>();
     readonly editar = output<T>();

     protected readonly itens = signal<T[]>([]);
     protected readonly total = signal(0);
     protected readonly pagina = signal(0);
     protected readonly tamanho = signal(TAMANHO_PAGINA_PADRAO);
     protected readonly carregando = signal(false);
     protected readonly filtros = signal<Filtros>({});

     /** Opcoes dos filtros de selecao, buscadas no back (RF16, RF20). */
     protected readonly opcoesFiltro = signal<Record<string, OpcaoCampo[]>>({});

     protected readonly colunasExibidas = computed(() => [
       ...this.config().colunas.map((c) => c.campo),
       'acoes',
     ]);

     ngOnInit(): void {
       this.carregar();
       for (const filtro of this.config().filtros ?? []) {
         if (filtro.tipo === 'selecao' && filtro.opcoes) {
           this.opcoesFiltro.update((atual) => ({ ...atual, [filtro.campo]: filtro.opcoes ?? [] }));
         } else if (filtro.tipo === 'selecao' && filtro.opcoesDe) {
           this.carregarOpcoesFiltro(filtro.campo, filtro.opcoesDe);
         }
       }
     }

     recarregar(): void {
       this.carregar();
     }

     protected mudarPagina(evento: PageEvent): void {
       this.pagina.set(evento.pageIndex);
       this.tamanho.set(evento.pageSize);
       this.carregar();
     }

     protected alterarFiltro(campo: string, valor: string | number | null): void {
       this.filtros.update((atual) => ({ ...atual, [campo]: valor }));
     }

     private carregarOpcoesFiltro(campo: string, origem: OrigemOpcoes): void {
       this.crud.opcoes(origem).subscribe({
         next: (opcoes) => this.opcoesFiltro.update((atual) => ({ ...atual, [campo]: opcoes })),
         error: () => {}, // o erroInterceptor ja mostrou a mensagem
       });
     }

     protected filtrar(): void {
       this.pagina.set(0);
       this.carregar();
     }

     protected limpar(): void {
       this.filtros.set({});
       this.pagina.set(0);
       this.carregar();
     }

     /** Acao extra da configuracao (ex.: Historico): abre o componente num dialogo com o item da linha. */
     protected abrirExtra(acao: AcaoExtraConfig, item: T): void {
       this.dialog.open(acao.componente, { data: { item }, width: acao.largura ?? '560px' });
     }

     protected inativar(item: T): void {
       const motivos = this.config().motivosInativacao;
       const dados$: Observable<DadosInativacao | undefined> = motivos?.length
         ? this.dialog
             .open<InativarDialogComponent, DadosInativarDialog, DadosInativacao>(
               InativarDialogComponent,
               {
                 data: {
                   titulo: 'Inativar registro',
                   motivos,
                   pedirDescricao: this.config().inativacaoComDescricao,
                 },
               },
             )
             .afterClosed()
         : this.confirmar(
             'Inativar registro',
             'O registro deixa de ficar ativo, mas pode ser reativado depois.',
             'Inativar',
           ).pipe(map((ok) => (ok ? {} : undefined)));

       this.executar(
         dados$.pipe(
           filter((dados): dados is DadosInativacao => dados !== undefined),
           switchMap((dados) => this.crud.inativar(this.config().endpoint, item.id, dados)),
         ),
         'Registro inativado.',
       );
     }

     protected reativar(item: T): void {
       this.executar(
         this.confirmar('Reativar registro', 'O registro volta a ficar ativo.', 'Reativar').pipe(
           filter((ok) => ok),
           switchMap(() => this.crud.reativar(this.config().endpoint, item.id)),
         ),
         'Registro reativado.',
       );
     }

     protected excluir(item: T): void {
       this.executar(
         this.confirmar(
           'Excluir registro',
           'Esta ação não pode ser desfeita. Registros com histórico não podem ser excluídos; nesse caso, use Inativar.',
           'Excluir',
         ).pipe(
           filter((ok) => ok),
           switchMap(() => this.crud.excluir(this.config().endpoint, item.id)),
         ),
         'Registro excluído.',
       );
     }

     protected valor(item: T, campo: string): unknown {
       return campo
         .split('.')
         .reduce<unknown>(
           (atual, parte) =>
             atual == null ? undefined : (atual as Record<string, unknown>)[parte],
           item,
         );
     }

     private confirmar(titulo: string, mensagem: string, textoConfirmar: string): Observable<boolean> {
       return this.dialog
         .open<ConfirmacaoDialogComponent, DadosConfirmacao, boolean>(ConfirmacaoDialogComponent, {
           data: { titulo, mensagem, textoConfirmar },
         })
         .afterClosed()
         .pipe(map((resposta) => resposta === true));
     }

     private executar(acao$: Observable<void>, textoSucesso: string): void {
       acao$.subscribe({
         next: () => {
           this.mensagem.sucesso(textoSucesso);
           this.carregar();
         },
         error: () => {}, // a mensagem de erro ja foi mostrada pelo interceptor
       });
     }

     private carregar(): void {
       this.carregando.set(true);
       this.crud
         .listar<T>(this.config().endpoint, this.pagina(), this.tamanho(), this.filtros())
         .subscribe({
           next: (pagina) => {
             this.itens.set(pagina.conteudo);
             this.total.set(pagina.totalElementos);
             this.carregando.set(false);
           },
           error: () => this.carregando.set(false),
         });
     }
   }

