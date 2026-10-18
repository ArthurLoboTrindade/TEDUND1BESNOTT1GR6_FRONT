import { Component } from '@angular/core';
import { CrudPaginaComponent } from '../../../shared/crud/crud-pagina.component';
import { FISCAL_CONFIG } from './fiscal.config';

@Component({
  selector: 'app-fiscal-lista',
  imports: [CrudPaginaComponent],
  template: `<app-crud-pagina [config]="config" />`,
})
export class FiscalListaComponent {
  protected readonly config = FISCAL_CONFIG;
}