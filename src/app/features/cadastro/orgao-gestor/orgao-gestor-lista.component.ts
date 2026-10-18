import { Component } from '@angular/core';
import { CrudPaginaComponent } from '../../../shared/crud/crud-pagina.component';
import { ORGAO_GESTOR_CONFIG } from './orgao-gestor.config';

@Component({
  selector: 'app-orgao-gestor-lista',
  imports: [CrudPaginaComponent],
  template: `<app-crud-pagina [config]="config" />`,
})
export class OrgaoGestorListaComponent {
  protected readonly config = ORGAO_GESTOR_CONFIG;
}