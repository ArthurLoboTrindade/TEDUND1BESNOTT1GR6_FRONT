import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter,Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Perfil } from './perfil';
import { autenticadoGuard, perfilGuard, visitanteGuard, exigePerfil } from './auth.guards';
import { AuthService } from './auth.service';
import { describe, expect, it } from 'vitest';

function configurar(perfis: Perfil[] | null): void {
    const logado = perfis !== null;
    TestBed.configureTestingModule({
        providers: [
            provideRouter([]),
            {
                provide: AuthService,
                useValue: {
                    autenticado: signal(logado),
                    possuiAlgumPerfil: (lista: readonly Perfil[]) =>
                        lista.some((p) => (perfis ?? []).includes(p)),
                    paginaInicial: () => '/inicio-do-perfil',
                },
            },
        ],
    });
}

function rodar(guard: typeof perfilGuard | typeof autenticadoGuard, url = '/'): unknown {
    return TestBed.runInInjectionContext(() => guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot));
}

function destino(resultado: unknown): string {
    return TestBed.inject(Router).serializeUrl(resultado as UrlTree);
}

describe('guards de acesso', () => {
    it('autenticadoGuard: sem sessao vai para o login', () => {
        configurar(null);
        expect(destino(rodar(autenticadoGuard))).toBe('/login');
    });

    it('autenticadoGuard: com sessao entra', () => {
        configurar(['ADMINISTRADOR']);
        expect(rodar(autenticadoGuard)).toBe(true);
    });

    it('visitanteGuard: quem ja esta logado nao ve o login de novo', () => {
        configurar(['USUARIO']);
        expect(destino(rodar(visitanteGuard))).toBe('/inicio-do-perfil');
    });

    it('perfilGuard: rota de outro perfil redireciona em vez de abrir (RF03)', () => {
        configurar(['USUARIO']);
        expect(destino(rodar(perfilGuard, '/cadastro/tipos-manejo'))).toBe('/inicio-do-perfil');
    });

    it('perfilGuard: rota do proprio perfil abre, inclusive com filtro na URL', () => {
        configurar(['ADMINISTRADOR']);
        expect(rodar(perfilGuard, '/cadastro/tipos-manejo?pagina=2')).toBe(true);
    });

    it('perfilGuard: dois perfis abrem as rotas dos dois (RF04)', () => {
        configurar(['COLABORADOR', 'USUARIO']);
        expect(rodar(perfilGuard, '/pontos')).toBe(true);
        expect(rodar(perfilGuard, '/minhas-solicitacoes/uso')).toBe(true);
    });

    it('perfilGuard: caminho fora do menu segue (cai em "Em construcao")', () => {
        configurar(['USUARIO']);
        expect(rodar(perfilGuard, '/qualquer-coisa')).toBe(true);
    });
    
    it('exigePerfil: rota fora do shell abre para quem tem o perfil', () => {
        configurar(['COLABORADOR', 'USUARIO']);
        expect(rodar(exigePerfil('COLABORADOR'))).toBe(true);
    });

    it('exigePerfil: sem o perfil, vai para a pagina inicial', () => {
        configurar(['ADMINISTRADOR']);
        expect(destino(rodar(exigePerfil('COLABORADOR')))).toBe('/inicio-do-perfil');
    });
});