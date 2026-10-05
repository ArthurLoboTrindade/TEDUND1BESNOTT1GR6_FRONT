   import { TestBed } from '@angular/core/testing';
   import { provideHttpClient } from '@angular/common/http';
   import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
   import { EntidadeBase } from '../../core/models/entidade-base.model';
   import { Pagina } from '../../core/models/page.model';
   import { CrudConfig } from './campo-config.model';
   import { CrudTableComponent } from './crud-table.component';

   interface Teste extends EntidadeBase {
     nome: string;
     contato?: { email: string };
   }

   const CONFIG: CrudConfig<Teste> = {
     titulo: 'Testes',
     endpoint: '/api/teste',
     colunas: [
       { campo: 'nome', label: 'Nome' },
       { campo: 'contato.email', label: 'E-mail' },
       { campo: 'dataCadastro', label: 'Cadastro', tipo: 'data' },
       { campo: 'status', label: 'Status', tipo: 'status' },
     ],
     campos: [],
   };

   const ITENS: Teste[] = [
     { id: 1, nome: 'Alfa', contato: { email: 'alfa@teste.com' }, dataCadastro: '2026-10-04T10:00:00', status: 'ATIVO' },
     { id: 2, nome: 'Beta', dataCadastro: '2026-10-05T10:00:00', status: 'INATIVO' },
   ];

   function pagina(itens: Teste[], total = itens.length): Pagina<Teste> {
     return { conteudo: itens, pagina: 0, tamanho: 20, totalElementos: total, totalPaginas: 1 };
   }

   describe('CrudTableComponent', () => {
     let backFalso: HttpTestingController;

     beforeEach(() => {
       TestBed.configureTestingModule({
         imports: [CrudTableComponent],
         providers: [provideHttpClient(), provideHttpClientTesting()],
       });
       backFalso = TestBed.inject(HttpTestingController);
     });

     afterEach(() => backFalso.verify());

     async function abrirComResposta(resposta: Pagina<Teste>) {
       const fixture = TestBed.createComponent(CrudTableComponent);
       fixture.componentRef.setInput('config', CONFIG);
       fixture.detectChanges();
       backFalso.expectOne('/api/teste?page=0&size=20').flush(resposta);
       fixture.detectChanges();
       await fixture.whenStable();
       const tela: HTMLElement = fixture.nativeElement;
       return { fixture, tela };
     }

     it('mostra o titulo da configuracao', async () => {
       const { tela } = await abrirComResposta(pagina(ITENS));
       expect(tela.querySelector('h2')?.textContent).toContain('Testes');
     });

     it('desenha uma linha por item da pagina', async () => {
       const { tela } = await abrirComResposta(pagina(ITENS));
       expect(tela.querySelectorAll('tr.mat-mdc-row').length).toBe(2);
     });

     it('mostra campo aninhado, data dd/MM/aaaa e status traduzido', async () => {
       const { tela } = await abrirComResposta(pagina(ITENS));
       const linhas = tela.querySelectorAll('tr.mat-mdc-row');
       expect(linhas[0].textContent).toContain('alfa@teste.com');
       expect(linhas[0].textContent).toContain('04/10/2026');
       expect(linhas[0].textContent).toContain('Ativo');
       expect(linhas[1].textContent).toContain('Inativo');
     });

     it('sem itens, mostra a mensagem de lista vazia', async () => {
       const { tela } = await abrirComResposta(pagina([]));
       expect(tela.textContent).toContain('Nenhum registro encontrado.');
     });

     it('ao trocar de pagina, busca a pagina nova no back', async () => {
       const { fixture } = await abrirComResposta(pagina(ITENS, 40));
       fixture.componentInstance['mudarPagina']({ pageIndex: 1, pageSize: 20, length: 40 });
       backFalso.expectOne('/api/teste?page=1&size=20').flush(pagina(ITENS, 40));
     });
   });