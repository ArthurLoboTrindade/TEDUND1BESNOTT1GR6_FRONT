   import { Component } from '@angular/core';
   import { CrudPaginaComponent } from '../../../shared/crud/crud-pagina.component';
   import { TIPO_MANEJO_CONFIG } from './tipo-manejo.config';

   @Component({
     selector: 'app-tipo-manejo-lista',
     imports: [CrudPaginaComponent],
     template: `<app-crud-pagina [config]="config" />`,
   })
   export class TipoManejoListaComponent {
     protected readonly config = TIPO_MANEJO_CONFIG;
   }