import { Component,computed, inject,input, OnInit, signal } from "@angular/core";
import { DatePipe } from "@angular/common";
import { MatTableModule } from "@angular/material/table";
import { MatPaginatorModule, PageEvent } from "@angular/material/paginator";
import { EntidadeBase } from "../../core/models/entidade-base.model";
import { CrudConfig } from "./campo-config.model";
import { CrudService, Filtros, TAMANHO_PAGINA_PADRAO } from "./crud.service";
import { config } from "rxjs";

@Component({
    selector: 'app-crud-table',
    imports: [DatePipe, MatTableModule,MatPaginatorModule],
    template:`
    <h2>{{config().titulo}}</h2>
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
    styles:`
    :host{display: block;}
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
    `     
})
export class CrudTableComponent<T extends EntidadeBase> implements OnInit {
     private readonly crud = inject(CrudService);

     readonly config = input.required<CrudConfig<T>>();

     protected readonly itens = signal<T[]>([]);
     protected readonly total = signal(0);
     protected readonly pagina = signal(0);
     protected readonly tamanho = signal(TAMANHO_PAGINA_PADRAO);
     protected readonly carregando = signal(false);
     protected readonly filtros = signal<Filtros>({});

     protected readonly colunasExibidas = computed(() => this.config().colunas.map((c) => c.campo));

     ngOnInit(): void {
       this.carregar();
     }

     recarregar(): void {
       this.carregar();
     }

     protected mudarPagina(evento: PageEvent): void {
       this.pagina.set(evento.pageIndex);
       this.tamanho.set(evento.pageSize);
       this.carregar();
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