   // ERS 3.1 / RNF24: telefone (DD) NNNNN-NNNN e data dd/MM/aaaa.
   // ERS 3.4: datas vao ao back em ISO (aaaa-MM-dd). Validacao so de usabilidade (RNF04).

   export function somenteDigitos(valor: string): string {
     return valor.replace(/\D/g, '');
   }

   export function mascararTelefone(valor: string): string {
     const d = somenteDigitos(valor).slice(0, 11);
     if (d.length === 0) {
       return '';
     }
     if (d.length <= 2) {
       return `(${d}`;
     }
     if (d.length <= 6) {
       return `(${d.slice(0, 2)}) ${d.slice(2)}`;
     }
     if (d.length <= 10) {
       return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
     }
     return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
   }

   export function mascararData(valor: string): string {
     const d = somenteDigitos(valor).slice(0, 8);
     if (d.length <= 2) {
       return d;
     }
     if (d.length <= 4) {
       return `${d.slice(0, 2)}/${d.slice(2)}`;
     }
     return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
   }

   /** dd/MM/aaaa -> aaaa-MM-dd. Devolve null se estiver incompleta ou nao existir (ex.: 31/02). */
   export function dataParaIso(valor: string): string | null {
     const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(valor);
     if (!partes) {
       return null;
     }
     const [, dia, mes, ano] = partes;
     const data = new Date(Number(ano), Number(mes) - 1, Number(dia));
     const existe =
       data.getFullYear() === Number(ano) &&
       data.getMonth() === Number(mes) - 1 &&
       data.getDate() === Number(dia);
     return existe ? `${ano}-${mes}-${dia}` : null;
   }

   /** aaaa-MM-dd (ou aaaa-MM-ddTHH:mm:ss) -> dd/MM/aaaa. */
   export function isoParaData(valor: string | null | undefined): string {
     const partes = /^(\d{4})-(\d{2})-(\d{2})/.exec(valor ?? '');
     return partes ? `${partes[3]}/${partes[2]}/${partes[1]}` : '';
   }