   import { Component, inject, input, viewChild } from '@angular/core';
   import { MatButtonModule } from '@angular/material/button';
   import { MatDialog } from '@angular/material/dialog';
   import { EntidadeBase } from '../../core/models/entidade-base.model';
   import { CrudConfig } from './campo-config.model';
   import { CrudFormDialogComponent, DadosFormDialog } from './crud-form-dialog.component';
   import { CrudTableComponent } from './crud-table.component';
   import { CrudService } from './crud.service';

   @Component({
     selector: 'app-crud-pagina',
     imports: [MatButtonModule, CrudTableComponent],
     template: `
       <div class="topo">
         <button mat-flat-button (click)="novo()">Novo</button>
       </div>
       <app-crud-table [config]="config()" (editar)="editar($event)" />
     `,
     styles: `.topo { display: flex; justify-content: flex-end; margin-bottom: 8px; }`,
   })
   export class CrudPaginaComponent<T extends EntidadeBase> {
     private readonly dialog = inject(MatDialog);
     private readonly crud = inject(CrudService);

     readonly config = input.required<CrudConfig<T>>();
     private readonly tabela = viewChild.required(CrudTableComponent);

     protected novo(): void {
       this.abrirFormulario(null);
     }

     protected editar(item: T): void {
       this.crud.buscar<T>(this.config().endpoint, item.id).subscribe({
         next: (completo) => this.abrirFormulario(completo),
         error: () => {}, // a mensagem de erro ja foi mostrada pelo interceptor
       });
     }

     private abrirFormulario(item: T | null): void {
       this.dialog
         .open<CrudFormDialogComponent, DadosFormDialog<T>, boolean>(CrudFormDialogComponent, {
           data: { config: this.config(), item },
           width: '560px',
           maxWidth: '95vw',
         })
         .afterClosed()
         .subscribe((salvou) => {
           if (salvou) {
             this.tabela().recarregar();
           }
         });
     }
   }