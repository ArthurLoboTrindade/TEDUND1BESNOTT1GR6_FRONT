import { Component } from '@angular/core';
import { CrudPaginaComponent } from '../../../shared/crud/crud-pagina.component';
import { USUARIO_CONFIG } from './usuario.config';

@Component({
  selector: 'app-usuario-lista',
  imports: [CrudPaginaComponent],
  template: `<app-crud-pagina [config]="config" />`,
})
export class UsuarioListaComponent {
  protected readonly config = USUARIO_CONFIG;
}