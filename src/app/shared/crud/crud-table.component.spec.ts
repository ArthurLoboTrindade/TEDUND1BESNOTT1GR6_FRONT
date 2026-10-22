   import { TestBed } from '@angular/core/testing';
   import { provideHttpClient } from '@angular/common/http';
   import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
   import { MatDialog } from '@angular/material/dialog';
   import { of } from 'rxjs';
   import { vi } from 'vitest';
   import { EntidadeBase } from '../../core/models/entidade-base.model';
   import { Pagina } from '../../core/models/page.model';
   import { MensagemService } from '../ui/mensagem.service';
   import { ConfirmacaoDialogComponent } from '../ui/confirmacao-dialog.component';
   import { InativarDialogComponent } from '../ui/inativar-dialog.component';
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
     filtros: [
       { campo: 'nome', label: 'Nome' },
       { campo: 'status', label: 'Status', tipo: 'status' },
     ],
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
     const dialog = { open: vi.fn() };
     const mensagem = { sucesso: vi.fn(), erro: vi.fn() };

     beforeEach(() => {
       dialog.open.mockReset();
       mensagem.sucesso.mockClear();
       TestBed.configureTestingModule({
         imports: [CrudTableComponent],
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

     it('filtro de selecao com opcoes fixas (RF38): nao busca no back e envia o valor escolhido', async () => {
       const config: CrudConfig<Teste> = {
         ...CONFIG,
         filtros: [{ campo: 'tipo', label: 'Tipo', tipo: 'selecao', opcoes: [{ valor: 'TORRE', label: 'Torre' }, { valor: 'POSTO', label: 'Posto' }] }],
       };
       const { fixture, tela } = await abrirComResposta(pagina(ITENS), config);

       (tela.querySelector('.filtros .mat-mdc-select-trigger') as HTMLElement).click();
       fixture.detectChanges();
       const opcoes = Array.from(document.querySelectorAll<HTMLElement>('mat-option'));
       expect(opcoes.map((o) => o.textContent?.trim())).toEqual(['Todos', 'Torre', 'Posto']);

       opcoes[2].click();
       fixture.detectChanges();
       (tela.querySelectorAll('.filtros button')[0] as HTMLButtonElement).click();

       backFalso.expectOne('/api/teste?page=0&size=20&tipo=POSTO').flush(pagina([]));
     });

     it('acoesExtras: mostra o botao em cada linha e abre o componente com o item da linha', async () => {
       class Qualquer {}
       const { tela } = await abrirComResposta(pagina(ITENS), { ...CONFIG, acoesExtras: [{ rotulo: 'Histórico', componente: Qualquer }] });
       const botoes = tela.querySelectorAll('button.acao-extra');
       expect(botoes.length).toBe(2);
       (botoes[0] as HTMLButtonElement).click();
       expect(dialog.open).toHaveBeenCalledWith(Qualquer, expect.objectContaining({ data: { item: ITENS[0] } }));
     });

     async function abrirComResposta(resposta: Pagina<Teste>, config: CrudConfig<Teste> = CONFIG) {
       const fixture = TestBed.createComponent(CrudTableComponent);
       fixture.componentRef.setInput('config', config);
       fixture.detectChanges();
       backFalso.expectOne('/api/teste?page=0&size=20').flush(resposta);
       fixture.detectChanges();
       await fixture.whenStable();
       const tela: HTMLElement = fixture.nativeElement;
       return { fixture, tela };
     }

     function botao(tela: HTMLElement, linha: number, texto: string): HTMLButtonElement {
       const botoes = Array.from(tela.querySelectorAll('tr.mat-mdc-row')[linha].querySelectorAll('button'));
       const achado = botoes.find((b) => b.textContent?.trim() === texto);
       if (!achado) {
         throw new Error(`Botao ${texto} nao encontrado na linha ${linha}`);
       }
       return achado;
     }

     function dialogResponde(resultado: unknown): void {
       dialog.open.mockReturnValue({ afterClosed: () => of(resultado) });
     }

     function recarregou(): void {
       backFalso.expectOne('/api/teste?page=0&size=20').flush(pagina(ITENS));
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

     it('filtrar: envia o texto digitado e volta para a pagina 0', async () => {
       const { fixture, tela } = await abrirComResposta(pagina(ITENS));
       const campo = tela.querySelector('.filtros input') as HTMLInputElement;
       campo.value = 'Al';
       campo.dispatchEvent(new Event('input'));
       const botoes = tela.querySelectorAll('.filtros button');
       (botoes[0] as HTMLButtonElement).click();

       backFalso.expectOne('/api/teste?page=0&size=20&nome=Al').flush(pagina([ITENS[0]]));
       fixture.detectChanges();
       await fixture.whenStable();
       expect(tela.querySelectorAll('tr.mat-mdc-row').length).toBe(1);
     });

     it('limpar: remove os filtros e busca de novo', async () => {
       const { tela } = await abrirComResposta(pagina(ITENS));
       const campo = tela.querySelector('.filtros input') as HTMLInputElement;
       campo.value = 'Al';
       campo.dispatchEvent(new Event('input'));
       const botoes = tela.querySelectorAll('.filtros button');
       (botoes[1] as HTMLButtonElement).click();

       backFalso.expectOne('/api/teste?page=0&size=20').flush(pagina(ITENS));
     });

     it('acoes: linha ativa mostra Inativar e linha inativa mostra Reativar', async () => {
       const { tela } = await abrirComResposta(pagina(ITENS));
       const linhas = tela.querySelectorAll('tr.mat-mdc-row');
       expect(linhas[0].textContent).toContain('Inativar');
       expect(linhas[0].textContent).not.toContain('Reativar');
       expect(linhas[1].textContent).toContain('Reativar');
     });

     it('editar: avisa a tela com o item da linha', async () => {
       const { fixture, tela } = await abrirComResposta(pagina(ITENS));
       let emitido: unknown;
       fixture.componentInstance.editar.subscribe((item) => (emitido = item));
       botao(tela, 0, 'Editar').click();
       expect(emitido).toEqual(ITENS[0]);
     });

     it('inativar sem motivos (RF10): confirma, envia corpo vazio, avisa e recarrega', async () => {
       const { tela } = await abrirComResposta(pagina(ITENS));
       dialogResponde(true);
       botao(tela, 0, 'Inativar').click();

       expect(dialog.open.mock.calls[0][0]).toBe(ConfirmacaoDialogComponent);
       const req = backFalso.expectOne('/api/teste/1/inativar');
       expect(req.request.body).toEqual({});
       req.flush(null);
       expect(mensagem.sucesso).toHaveBeenCalledWith('Registro inativado.');
       recarregou();
     });

     it('inativar com motivos (RF23): abre o dialogo de motivo e envia o que ele devolve', async () => {
       const config: CrudConfig<Teste> = {
         ...CONFIG,
         motivosInativacao: [{ valor: 'OUTRO', label: 'Outro' }],
         inativacaoComDescricao: true,
       };
       const { tela } = await abrirComResposta(pagina(ITENS), config);
       dialogResponde({ motivo: 'OUTRO', descricao: 'Licenca' });
       botao(tela, 0, 'Inativar').click();

       expect(dialog.open.mock.calls[0][0]).toBe(InativarDialogComponent);
       expect(dialog.open.mock.calls[0][1].data.pedirDescricao).toBe(true);
       const req = backFalso.expectOne('/api/teste/1/inativar');
       expect(req.request.body).toEqual({ motivo: 'OUTRO', descricao: 'Licenca' });
       req.flush(null);
       recarregou();
     });

     it('cancelar o dialogo nao chama o back', async () => {
       const { tela } = await abrirComResposta(pagina(ITENS));
       dialogResponde(false);
       botao(tela, 0, 'Excluir').click();
       expect(mensagem.sucesso).not.toHaveBeenCalled();
     });

     it('fechar o dialogo com Esc (undefined) nao chama o back', async () => {
        const { tela } = await abrirComResposta(pagina(ITENS));
        dialogResponde(undefined);
        botao(tela, 0, 'Excluir').click();
        expect(mensagem.sucesso).not.toHaveBeenCalled();
     });

     it('excluir (RF11): confirmacao sugere inativar e chama DELETE', async () => {
       const { tela } = await abrirComResposta(pagina(ITENS));
       dialogResponde(true);
       botao(tela, 0, 'Excluir').click();

       expect(dialog.open.mock.calls[0][1].data.mensagem).toContain('use Inativar');
       const req = backFalso.expectOne('/api/teste/1');
       expect(req.request.method).toBe('DELETE');
       req.flush(null);
       expect(mensagem.sucesso).toHaveBeenCalledWith('Registro excluído.');
       recarregou();
     });

     it('reativar: PATCH /reativar na linha inativa', async () => {
       const { tela } = await abrirComResposta(pagina(ITENS));
       dialogResponde(true);
       botao(tela, 1, 'Reativar').click();

       backFalso.expectOne('/api/teste/2/reativar').flush(null);
       expect(mensagem.sucesso).toHaveBeenCalledWith('Registro reativado.');
       recarregou();
     });

     it('erro do back: nao mostra sucesso nem recarrega', async () => {
       const { tela } = await abrirComResposta(pagina(ITENS));
       dialogResponde(true);
       botao(tela, 0, 'Excluir').click();

       backFalso
         .expectOne('/api/teste/1')
         .flush({ mensagem: 'Possui historico.' }, { status: 409, statusText: 'Conflict' });
       expect(mensagem.sucesso).not.toHaveBeenCalled();
     });
     
     it('filtro de selecao (RF16/RF20): busca as opcoes no back e envia o id escolhido', async () => {
       const config: CrudConfig<Teste> = {
         ...CONFIG,
         filtros: [
           {
             campo: 'oagId',
             label: 'OAG',
             tipo: 'selecao',
             opcoesDe: { endpoint: '/api/orgaos-gestores', label: 'sigla' },
           },
         ],
       };
       const fixture = TestBed.createComponent(CrudTableComponent);
       fixture.componentRef.setInput('config', config);
       fixture.detectChanges();
       backFalso.expectOne('/api/teste?page=0&size=20').flush(pagina(ITENS));
       backFalso.expectOne('/api/orgaos-gestores?page=0&size=200').flush({
         conteudo: [
           { id: 1, dataCadastro: '2026-10-01T10:00:00', status: 'ATIVO', sigla: 'INEMA' },
           { id: 2, dataCadastro: '2026-10-01T10:00:00', status: 'INATIVO', sigla: 'SEMA' },
         ],
         pagina: 0,
         tamanho: 200,
         totalElementos: 2,
         totalPaginas: 1,
       });
       fixture.detectChanges();
       await fixture.whenStable();
       const tela: HTMLElement = fixture.nativeElement;

       (tela.querySelector('.filtros .mat-mdc-select-trigger') as HTMLElement).click();
       fixture.detectChanges();
       const opcoes = Array.from(document.querySelectorAll<HTMLElement>('mat-option'));
       expect(opcoes.map((o) => o.textContent?.trim())).toEqual(['Todos', 'INEMA', 'SEMA (inativa)']);
       expect(opcoes[2].getAttribute('aria-disabled')).toBe('false'); // no filtro a inativa pode ser escolhida

       opcoes[2].click();
       fixture.detectChanges();
       (tela.querySelectorAll('.filtros button')[0] as HTMLButtonElement).click();

       backFalso.expectOne('/api/teste?page=0&size=20&oagId=2').flush(pagina([]));
     });
   });