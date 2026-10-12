   import { Routes } from '@angular/router';

   export const routes: Routes = [
     {
    path: '',
    loadComponent: () => import('./layout/shell.component').then((m) => m.ShellComponent),
    children: [
      {
        path: 'cadastro/tipos-manejo',
        loadChildren: () =>
          import('./features/cadastro/tipo-manejo/tipo-manejo.routes').then((m) => m.TIPO_MANEJO_ROUTES),
      },
      // PROVISORIO: pagina inicial ate existir uma por perfil
      { path: '', pathMatch: 'full', redirectTo: 'cadastro/tipos-manejo' },
      // Itens do menu que ainda nao tem tela
      {
        path: '**',
        loadComponent: () =>
          import('./layout/em-construcao.component').then((m) => m.EmConstrucaoComponent),
      },
    ],
     },
   ];