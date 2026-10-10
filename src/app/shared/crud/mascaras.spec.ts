   import { dataParaIso, isoParaData, mascararData, mascararTelefone } from './mascaras';

   describe('mascararTelefone', () => {
     it('vazio e parcial', () => {
       expect(mascararTelefone('')).toBe('');
       expect(mascararTelefone('7')).toBe('(7');
       expect(mascararTelefone('71')).toBe('(71');
       expect(mascararTelefone('719')).toBe('(71) 9');
     });

     it('celular com 11 digitos: (DD) NNNNN-NNNN', () => {
       expect(mascararTelefone('71988887777')).toBe('(71) 98888-7777');
     });

     it('fixo com 10 digitos: (DD) NNNN-NNNN', () => {
       expect(mascararTelefone('7133334444')).toBe('(71) 3333-4444');
     });

     it('ignora o que nao e digito e corta o excesso', () => {
       expect(mascararTelefone('(71) 98888-7777')).toBe('(71) 98888-7777');
       expect(mascararTelefone('a7b1c9')).toBe('(71) 9');
       expect(mascararTelefone('719888877779999')).toBe('(71) 98888-7777');
     });
   });

   describe('mascararData', () => {
     it('parcial', () => {
       expect(mascararData('0')).toBe('0');
       expect(mascararData('09')).toBe('09');
       expect(mascararData('091')).toBe('09/1');
       expect(mascararData('09102')).toBe('09/10/2');
     });

     it('completa e corta o excesso', () => {
       expect(mascararData('09102026')).toBe('09/10/2026');
       expect(mascararData('0910202699')).toBe('09/10/2026');
     });
   });

   describe('dataParaIso', () => {
     it('data valida vira aaaa-MM-dd', () => {
       expect(dataParaIso('09/10/2026')).toBe('2026-10-09');
     });

     it('data que nao existe devolve null', () => {
       expect(dataParaIso('31/02/2026')).toBeNull();
       expect(dataParaIso('29/02/2026')).toBeNull();
       expect(dataParaIso('00/10/2026')).toBeNull();
     });

     it('29/02 em ano bissexto existe', () => {
       expect(dataParaIso('29/02/2028')).toBe('2028-02-29');
     });

     it('formato incompleto devolve null', () => {
       expect(dataParaIso('')).toBeNull();
       expect(dataParaIso('9/10/2026')).toBeNull();
       expect(dataParaIso('09/10/26')).toBeNull();
     });
   });

   describe('isoParaData', () => {
     it('data ISO vira dd/MM/aaaa', () => {
       expect(isoParaData('2026-10-09')).toBe('09/10/2026');
     });

     it('aceita data com hora', () => {
       expect(isoParaData('2026-10-09T10:00:00')).toBe('09/10/2026');
     });

     it('vazio ou invalido vira texto vazio', () => {
       expect(isoParaData(null)).toBe('');
       expect(isoParaData(undefined)).toBe('');
       expect(isoParaData('lixo')).toBe('');
     });
   });