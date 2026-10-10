   import { TestBed } from '@angular/core/testing';
   import { provideHttpClient } from '@angular/common/http';
   import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
   import { MatDialog } from '@angular/material/dialog';
   import { of } from 'rxjs';
   import { vi } from 'vitest';
   import { EntidadeBase } from '../../core/models/entidade-base.model';
   import { Pagina } from '../../core/models/page.model';
   import { MensagemService } from '../ui/mensagem.service';
   import { CrudConfig } from './campo-config.model';
   import { CrudFormDialogComponent } from './crud-form-dialog.component';
   import { CrudPaginaComponent } from './crud-pagina.component';

   interface Teste extends EntidadeBase {
     nome: string;
     descricao?: string;
   }

   const CONFIG: CrudConfig<Teste> = {
     titulo: 'Testes',
     endpoint: '/api/teste',
     colunas: [{ campo: 'nome', label: 'Nome' }],
     campos: [{ nome: 'nome', label: 'Nome', tipo: 'texto', obrigatorio: true }],
   };

   const ITENS: Teste[] = [{ id: 1, nome: 'Alfa', dataCadastro: '2026-10-01T10:00:00', status: 'ATIVO' }];
   const PAGINA: Pagina<Teste> = { conteudo: ITENS, pagina: 0, tamanho: 20, totalElementos: 1, totalPaginas: 1 };
   const LISTA = '/api/teste?page=0&size=20';

   describe('CrudPaginaComponent', () => {
     let backFalso: HttpTestingController;
     const dialog = { open: vi.fn() };
     const mensagem = { sucesso: vi.fn(), erro: vi.fn() };

     beforeEach(() => {
       dialog.open.mockReset();
       TestBed.configureTestingModule({
         imports: [CrudPaginaComponent],
         providers: [
           provideHttpClient(),
           provideHttpClientTesting(),
           { provide: MatDialog, useValue: dialog },
           { provide: MensagemService, useValue: mensagem },
         ],
       });
       backFalso = TestBed.inject(HttpTestingController);
     });

     afterEach(() => backFalso.verify());

     async function abrir(): Promise<HTMLElement> {
       const fixture = TestBed.createComponent(CrudPaginaComponent);
       fixture.componentRef.setInput('config', CONFIG);
       fixture.detectChanges();
       backFalso.expectOne(LISTA).flush(PAGINA);
       fixture.detectChanges();
       await fixture.whenStable();
       return fixture.nativeElement;
     }

     function dialogFecha(resultado: boolean): void {
       dialog.open.mockReturnValue({ afterClosed: () => of(resultado) });
     }

     it('Novo: abre o formulario vazio e recarrega a lista quando salva', async () => {
       const tela = await abrir();
       dialogFecha(true);
       (tela.querySelector('.topo button') as HTMLButtonElement).click();

       expect(dialog.open.mock.calls[0][0]).toBe(CrudFormDialogComponent);
       expect(dialog.open.mock.calls[0][1].data.item).toBeNull();
       backFalso.expectOne(LISTA).flush(PAGINA);
     });

     it('Editar: busca o registro completo pelo id e abre o formulario com ele', async () => {
       const tela = await abrir();
       dialogFecha(false);
       const editar = Array.from(tela.querySelectorAll('tr.mat-mdc-row button')).find(
         (b) => b.textContent?.trim() === 'Editar',
       ) as HTMLButtonElement;
       editar.click();

       const completo = { ...ITENS[0], descricao: 'registro completo' };
       backFalso.expectOne('/api/teste/1').flush(completo);
       expect(dialog.open.mock.calls[0][1].data.item).toEqual(completo);
     });

     it('fechar o formulario sem salvar nao recarrega a lista', async () => {
       const tela = await abrir();
       dialogFecha(false);
       (tela.querySelector('.topo button') as HTMLButtonElement).click();
       expect(dialog.open).toHaveBeenCalled();
     });
   });