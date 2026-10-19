   import { ApplicationConfig, isDevMode, provideBrowserGlobalErrorListeners, inject, provideAppInitializer } from '@angular/core';
   import { provideRouter } from '@angular/router';
   import { provideHttpClient, withInterceptors } from '@angular/common/http';
   import { firstValueFrom } from 'rxjs';
   import { routes } from './app.routes';
   import { erroInterceptor } from './core/http/erro.interceptor';
   import { dadosFixosInterceptor } from './core/http/dados-fixos.interceptor';
   import { AuthService } from './core/auth/auth.service';
   

   export const appConfig: ApplicationConfig = {
     providers: [
       provideBrowserGlobalErrorListeners(),
       provideRouter(routes),
       provideHttpClient(
         withInterceptors([
           erroInterceptor,
           // PROVISORIO: login de teste so em desenvolvimento (ng serve), quando o back nao responde
           ...(isDevMode() ? [dadosFixosInterceptor] : []),
         ]),
       ),
       provideAppInitializer(() => firstValueFrom(inject(AuthService).carregarSessao())),
     ],
   };