   import { TestBed } from '@angular/core/testing';
   import { provideHttpClient } from '@angular/common/http';
   import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
   import { EntidadeBase } from '../../core/models/entidade-base.model';
   import { Pagina } from '../../core/models/page.model';
   import { CrudService } from './crud.service';
   import { OpcaoCampo } from './campo-config.model';

   interface Teste extends EntidadeBase {
     nome: string;
   }

   const ENDPOINT = '/api/teste';

   describe('CrudService', () => {
     let servico: CrudService;
     let backFalso: HttpTestingController;

     beforeEach(() => {
       TestBed.configureTestingModule({
         providers: [provideHttpClient(), provideHttpClientTesting()],
       });
       servico = TestBed.inject(CrudService);
       backFalso = TestBed.inject(HttpTestingController);
     });

     afterEach(() => backFalso.verify());

     it('listar: usa pagina 0 e tamanho 20 por padrao e devolve a pagina', () => {
       const resposta: Pagina<Teste> = {
         conteudo: [{ id: 1, dataCadastro: '2026-10-04T10:00:00', status: 'ATIVO', nome: 'A' }],
         pagina: 0,
         tamanho: 20,
         totalElementos: 1,
         totalPaginas: 1,
       };
       let recebida: Pagina<Teste> | undefined;

       servico.listar<Teste>(ENDPOINT).subscribe((p) => (recebida = p));

       const req = backFalso.expectOne(`${ENDPOINT}?page=0&size=20`);
       expect(req.request.method).toBe('GET');
       req.flush(resposta);
       expect(recebida).toEqual(resposta);
     });

     it('listar: envia os filtros preenchidos e ignora os vazios', () => {
       servico
         .listar<Teste>(ENDPOINT, 2, 10, { sigla: 'IBAMA', nome: '', status: null, ativo: true })
         .subscribe();

       backFalso.expectOne(`${ENDPOINT}?page=2&size=10&sigla=IBAMA&ativo=true`).flush({});
     });

     it('buscar: GET no endereco com o id', () => {
       servico.buscar<Teste>(ENDPOINT, 5).subscribe();

       const req = backFalso.expectOne(`${ENDPOINT}/5`);
       expect(req.request.method).toBe('GET');
       req.flush({});
     });

     it('criar: POST com os dados no corpo', () => {
       const dados = { nome: 'Novo' };
       servico.criar<Teste>(ENDPOINT, dados).subscribe();

       const req = backFalso.expectOne(ENDPOINT);
       expect(req.request.method).toBe('POST');
       expect(req.request.body).toEqual(dados);
       req.flush({});
     });

     it('atualizar: PUT no endereco com o id e os dados no corpo', () => {
       const dados = { nome: 'Alterado' };
       servico.atualizar<Teste>(ENDPOINT, 5, dados).subscribe();

       const req = backFalso.expectOne(`${ENDPOINT}/5`);
       expect(req.request.method).toBe('PUT');
       expect(req.request.body).toEqual(dados);
       req.flush({});
     });

     it('inativar com motivo e descricao (RF23): envia os dois no corpo', () => {
      servico.inativar(ENDPOINT, 5, { motivo: 'AFASTAMENTO', descricao: 'Licenca medica' }).subscribe();

      const req = backFalso.expectOne(`${ENDPOINT}/5/inativar`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual({ motivo: 'AFASTAMENTO', descricao: 'Licenca medica' });
      req.flush(null);
     });

     it('inativar so com motivo (RF36): envia apenas o motivo', () => {
      servico.inativar(ENDPOINT, 5, { motivo: 'MANUTENCAO' }).subscribe();

      const req = backFalso.expectOne(`${ENDPOINT}/5/inativar`);
      expect(req.request.body).toEqual({ motivo: 'MANUTENCAO' });
      req.flush(null);
     });

     it('inativar sem dados: envia corpo vazio', () => {
      servico.inativar(ENDPOINT, 5).subscribe();

      const req = backFalso.expectOne(`${ENDPOINT}/5/inativar`);
      expect(req.request.body).toEqual({});
      req.flush(null);
     });

     it('reativar: PATCH /reativar', () => {
       servico.reativar(ENDPOINT, 5).subscribe();

       const req = backFalso.expectOne(`${ENDPOINT}/5/reativar`);
       expect(req.request.method).toBe('PATCH');
       req.flush(null);
     });

     it('excluir: DELETE no endereco com o id', () => {
       servico.excluir(ENDPOINT, 5).subscribe();

       const req = backFalso.expectOne(`${ENDPOINT}/5`);
       expect(req.request.method).toBe('DELETE');
       req.flush(null);
     });

     
     it('opcoes: busca ate 200 itens e converte em opcoes, marcando os inativos', () => {
       let recebidas: OpcaoCampo[] | undefined;

       servico.opcoes({ endpoint: '/api/orgaos-gestores', label: 'sigla' }).subscribe((o) => (recebidas = o));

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

       expect(recebidas).toEqual([
         { valor: 1, label: 'INEMA', inativa: false },
         { valor: 2, label: 'SEMA', inativa: true },
       ]);
     });

     it('opcoes: lista vazia vira nenhuma opcao', () => {
       let recebidas: OpcaoCampo[] | undefined;

       servico.opcoes({ endpoint: '/api/unidades-conservacao', label: 'nome' }).subscribe((o) => (recebidas = o));

       backFalso.expectOne('/api/unidades-conservacao?page=0&size=200').flush({
         conteudo: [], pagina: 0, tamanho: 200, totalElementos: 0, totalPaginas: 0,
       });

       expect(recebidas).toEqual([]);
     });
   });