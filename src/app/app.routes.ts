   import { Routes } from '@angular/router';
   import { autenticadoGuard, perfilGuard, visitanteGuard, exigePerfil } from './core/auth/auth.guards';
   import { AuthService } from './core/auth/auth.service';
   import { inject } from '@angular/core';
   

   export const routes: Routes = [
    {
     path: 'login',
     canActivate: [visitanteGuard],
     loadComponent: () => import('./features/login/login.component').then((m) => m.LoginComponent),
    },
    {
     path: 'imprimir/relatorios/pontos',
     canActivate: [autenticadoGuard, exigePerfil('COLABORADOR')],
     loadComponent: () =>
       import('./features/relatorio/relatorio-impressao.component').then((m) => m.RelatorioImpressaoComponent),
    },
    {
     path: 'imprimir/relatorios/solicitacoes-avaliadas',
     canActivate: [autenticadoGuard, exigePerfil('COLABORADOR')],
     data: { relatorio: 'avaliadas' },
     loadComponent: () =>
       import('./features/relatorio/relatorio-solicitacoes-impressao.component').then((m) => m.RelatorioSolicitacoesImpressaoComponent),
    },
    {
     path: 'imprimir/relatorios/minhas-solicitacoes',
     canActivate: [autenticadoGuard, exigePerfil('USUARIO')],
     data: { relatorio: 'minhas' },
     loadComponent: () =>
       import('./features/relatorio/relatorio-solicitacoes-impressao.component').then((m) => m.RelatorioSolicitacoesImpressaoComponent),
    },
    {
     path: 'imprimir/relatorios/hierarquia',
     canActivate: [autenticadoGuard, exigePerfil('ADMINISTRADOR')],
     data: { relatorio: 'hierarquia' },
     loadComponent: () =>
       import('./features/relatorio/relatorio-admin-impressao.component').then((m) => m.RelatorioAdminImpressaoComponent),
    },
    {
     path: 'imprimir/relatorios/fiscais',
     canActivate: [autenticadoGuard, exigePerfil('ADMINISTRADOR')],
     data: { relatorio: 'fiscais' },
     loadComponent: () =>
       import('./features/relatorio/relatorio-admin-impressao.component').then((m) => m.RelatorioAdminImpressaoComponent),
    },        
    {
     path: '',
     canActivate: [autenticadoGuard],
     canActivateChild: [perfilGuard],
     loadComponent: () => import('./layout/shell.component').then((m) => m.ShellComponent),
     children: [
      {
        path: 'cadastro/tipos-manejo',
        loadChildren: () =>
          import('./features/cadastro/tipo-manejo/tipo-manejo.routes').then((m) => m.TIPO_MANEJO_ROUTES),
      },
      {
        path: 'pontos',
        loadChildren: () => import('./features/ponto/ponto.routes').then((m) => m.PONTO_ROUTES),
      },
      {
        path: 'solicitacoes/instalacao',
        loadComponent: () =>
          import('./features/solicitacao/solicitacoes-instalacao-colaborador.component').then((m) => m.SolicitacoesInstalacaoColaboradorComponent),
      },
      {
        path: 'solicitacoes/uso',
        loadComponent: () =>
          import('./features/solicitacao/solicitacoes-uso-pendentes.component').then((m) => m.SolicitacoesUsoPendentesComponent),
      },
      {
        path: 'minhas-solicitacoes/instalacao',
        loadComponent: () =>
          import('./features/solicitacao/minhas-solicitacoes-instalacao.component').then((m) => m.MinhasSolicitacoesInstalacaoComponent),
      },
      {
        path: 'minhas-solicitacoes/uso',
        loadComponent: () =>
          import('./features/solicitacao/minhas-solicitacoes-uso.component').then((m) => m.MinhasSolicitacoesUsoComponent),
      },
      {
        path: 'auditoria',
        loadComponent: () => import('./features/auditoria/auditoria.component').then((m) => m.AuditoriaComponent),
      },
      {
        path: 'relatorios',
        loadComponent: () =>
          import('./features/relatorio/relatorios.component').then((m) => m.RelatoriosComponent),
      },
      {
        path: 'acesso/usuarios',
        loadChildren: () => import('./features/acesso/usuario/usuario.routes').then((m) => m.USUARIO_ROUTES),
      },
      {
        path: 'acesso/fiscais',
        loadChildren: () => import('./features/acesso/fiscal/fiscal.routes').then((m) => m.FISCAL_ROUTES),
      },
      {
        path: 'cadastro/orgaos-gestores',
        loadChildren: () => import('./features/cadastro/orgao-gestor/orgao-gestor.routes').then((m) => m.ORGAO_GESTOR_ROUTES),
      },
      {
        path: 'cadastro/unidades-conservacao',
        loadChildren: () => import('./features/cadastro/unidade-conservacao/unidade-conservacao.routes').then((m) => m.UNIDADE_CONSERVACAO_ROUTES),
      },
      {
        path: 'cadastro/areas-manejo',
        loadChildren: () => import('./features/cadastro/area-manejo/area-manejo.routes').then((m) => m.AREA_MANEJO_ROUTES),
      },
      {
        path: 'cadastro/coordenadorias',
        loadChildren: () => import('./features/cadastro/coordenadoria/coordenadoria.routes').then((m) => m.COORDENADORIA_ROUTES),
      },
      // PROVISORIO: pagina inicial ate existir uma por perfil
      { path: '', pathMatch: 'full', redirectTo: () => inject(AuthService).paginaInicial()},
      // Itens do menu que ainda nao tem tela
      {
        path: '**',
        loadComponent: () =>
          import('./layout/em-construcao.component').then((m) => m.EmConstrucaoComponent),
      },
    ],
     },
   ];