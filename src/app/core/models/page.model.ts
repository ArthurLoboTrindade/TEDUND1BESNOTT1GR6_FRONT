   // Espelho do PageResponse do back (core/web/dto/PageResponse.java).
   // Se o formato do back mudar, ajustar so este arquivo.
   export interface Pagina<T> {
     conteudo: T[];
     pagina: number;
     tamanho: number;
     totalElementos: number;
     totalPaginas: number;
   }