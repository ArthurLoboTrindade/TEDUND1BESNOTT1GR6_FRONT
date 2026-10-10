   import { PaginadorPtBr } from './paginador-pt-br';

   describe('PaginadorPtBr', () => {
     const paginador = new PaginadorPtBr();

     it('textos em portugues', () => {
       expect(paginador.itemsPerPageLabel).toBe('Itens por página');
       expect(paginador.nextPageLabel).toBe('Próxima página');
     });

     it('faixa: primeira pagina, ultima pagina incompleta e lista vazia', () => {
       expect(paginador.getRangeLabel(0, 20, 45)).toBe('1 – 20 de 45');
       expect(paginador.getRangeLabel(2, 20, 45)).toBe('41 – 45 de 45');
       expect(paginador.getRangeLabel(0, 20, 0)).toBe('0 de 0');
     });
   });