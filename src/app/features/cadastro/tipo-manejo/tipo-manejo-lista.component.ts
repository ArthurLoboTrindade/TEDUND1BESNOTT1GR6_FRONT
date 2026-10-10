   import { Component } from '@angular/core';
   import { CrudTableComponent } from '../../../shared/crud/crud-table.component';
   import { TIPO_MANEJO_CONFIG } from './tipo-manejo.config';

   @Component({
     selector: 'app-tipo-manejo-lista',
     imports: [CrudTableComponent],
     template: `<app-crud-table [config]="config" />`,
   })
   export class TipoManejoListaComponent {
     protected readonly config = TIPO_MANEJO_CONFIG;
   }