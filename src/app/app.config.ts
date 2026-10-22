   import { ApplicationConfig, provideBrowserGlobalErrorListeners, inject, provideAppInitializer } from '@angular/core';
   import { provideRouter } from '@angular/router';
   import { provideHttpClient, withInterceptors } from '@angular/common/http';
   import { firstValueFrom } from 'rxjs';
   import { routes } from './app.routes';
   import { erroInterceptor } from './core/http/erro.interceptor';
   import { AuthService } from './core/auth/auth.service';

   export const appConfig: ApplicationConfig = {
     providers: [
       provideBrowserGlobalErrorListeners(),
       provideRouter(routes),
       provideHttpClient(withInterceptors([erroInterceptor])),
       provideAppInitializer(() => firstValueFrom(inject(AuthService).carregarSessao())),
     ],
   };