import { Component } from '@angular/core';
import { CrudPaginaComponent } from '../../../shared/crud/crud-pagina.component';
import { AREA_MANEJO_CONFIG } from './area-manejo.config';

@Component({
  selector: 'app-area-manejo-lista',
  imports: [CrudPaginaComponent],
  template: `<app-crud-pagina [config]="config" />`,
})
export class AreaManejoListaComponent {
  protected readonly config = AREA_MANEJO_CONFIG;
}