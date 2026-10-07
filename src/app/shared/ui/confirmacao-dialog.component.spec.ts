   import { TestBed } from '@angular/core/testing';
   import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
   import { vi } from 'vitest';
   import { ConfirmacaoDialogComponent, DadosConfirmacao } from './confirmacao-dialog.component';

   describe('ConfirmacaoDialogComponent', () => {
     const ref = { close: vi.fn() };

     function abrir(dados: DadosConfirmacao): HTMLElement {
       ref.close.mockClear();
       TestBed.configureTestingModule({
         imports: [ConfirmacaoDialogComponent],
         providers: [
           { provide: MAT_DIALOG_DATA, useValue: dados },
           { provide: MatDialogRef, useValue: ref },
         ],
       });
       const fixture = TestBed.createComponent(ConfirmacaoDialogComponent);
       fixture.detectChanges();
       return fixture.nativeElement;
     }

     it('mostra titulo, mensagem e o texto padrao do botao', () => {
       const tela = abrir({ titulo: 'Excluir', mensagem: 'Tem certeza?' });
       expect(tela.textContent).toContain('Excluir');
       expect(tela.textContent).toContain('Tem certeza?');
       expect(tela.querySelectorAll('button')[1].textContent).toContain('Confirmar');
     });

     it('confirmar fecha devolvendo true', () => {
       const tela = abrir({ titulo: 'T', mensagem: 'M', textoConfirmar: 'Excluir' });
       const confirmar = tela.querySelectorAll('button')[1] as HTMLButtonElement;
       expect(confirmar.textContent).toContain('Excluir');
       confirmar.click();
       expect(ref.close).toHaveBeenCalledWith(true);
     });

     it('cancelar fecha devolvendo false', () => {
       const tela = abrir({ titulo: 'T', mensagem: 'M' });
       (tela.querySelectorAll('button')[0] as HTMLButtonElement).click();
       expect(ref.close).toHaveBeenCalledWith(false);
     });
   });