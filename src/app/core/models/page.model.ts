   // Formato PROVISORIO, proposto a Eduarda e Yasmin em 04/10.
   // Quando o PageResponse do back for definido, ajustar so este arquivo.
   export interface Pagina<T> {
     conteudo: T[];
     pagina: number;
     tamanho: number;
     totalElementos: number;
     totalPaginas: number;
   }