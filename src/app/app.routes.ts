   import { Routes } from '@angular/router';

   export const routes: Routes = [
     {
       path: 'cadastro/tipos-manejo',
       loadChildren: () =>
         import('./features/cadastro/tipo-manejo/tipo-manejo.routes').then((m) => m.TIPO_MANEJO_ROUTES),
     },
   ];