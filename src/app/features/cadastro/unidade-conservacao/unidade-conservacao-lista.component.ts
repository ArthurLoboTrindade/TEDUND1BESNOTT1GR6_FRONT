import { Component } from '@angular/core';
import { CrudPaginaComponent } from '../../../shared/crud/crud-pagina.component';
import { UNIDADE_CONSERVACAO_CONFIG } from './unidade-conservacao.config';

@Component({
  selector: 'app-unidade-conservacao-lista',
  imports: [CrudPaginaComponent],
  template: `<app-crud-pagina [config]="config" />`,
})
export class UnidadeConservacaoListaComponent {
  protected readonly config = UNIDADE_CONSERVACAO_CONFIG;
}