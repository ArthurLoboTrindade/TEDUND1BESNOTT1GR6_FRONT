import { Component } from '@angular/core';
import { CrudPaginaComponent } from '../../shared/crud/crud-pagina.component';
import { PONTO_CONFIG } from './ponto.config';

@Component({
  selector: 'app-ponto-lista',
  imports: [CrudPaginaComponent],
  template: `<app-crud-pagina [config]="config" />`,
})
export class PontoListaComponent {
  protected readonly config = PONTO_CONFIG;
}