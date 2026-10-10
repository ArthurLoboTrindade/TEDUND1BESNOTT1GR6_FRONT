   import { TestBed, ComponentFixture } from '@angular/core/testing';
   import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
   import { vi } from 'vitest';
   import { DadosInativarDialog, InativarDialogComponent } from './inativar-dialog.component';

   const MOTIVOS = [
     { valor: 'MANUTENCAO', label: 'Manutenção' },
     { valor: 'OUTRO', label: 'Outro' },
   ];

   describe('InativarDialogComponent', () => {
     const ref = { close: vi.fn() };

     function abrir(dados: DadosInativarDialog): ComponentFixture<InativarDialogComponent> {
       ref.close.mockClear();
       TestBed.configureTestingModule({
         imports: [InativarDialogComponent],
         providers: [
           { provide: MAT_DIALOG_DATA, useValue: dados },
           { provide: MatDialogRef, useValue: ref },
         ],
       });
       const fixture = TestBed.createComponent(InativarDialogComponent);
       fixture.detectChanges();
       return fixture;
     }

     function botaoInativar(fixture: ComponentFixture<InativarDialogComponent>): HTMLButtonElement {
       return fixture.nativeElement.querySelectorAll('button')[1];
     }

     it('sem motivo escolhido, o botao Inativar fica desabilitado', () => {
       const fixture = abrir({ titulo: 'Inativar ponto', motivos: MOTIVOS });
       expect(botaoInativar(fixture).disabled).toBe(true);
     });

     it('ponto (RF36): sem campo de descricao, devolve so o motivo', () => {
       const fixture = abrir({ titulo: 'Inativar ponto', motivos: MOTIVOS });
       expect(fixture.nativeElement.querySelector('textarea')).toBeNull();

       fixture.componentInstance['motivo'].set('MANUTENCAO');
       fixture.detectChanges();
       botaoInativar(fixture).click();

       expect(ref.close).toHaveBeenCalledWith({ motivo: 'MANUTENCAO' });
     });

     it('fiscal (RF23): com descricao preenchida, devolve motivo e descricao', () => {
       const fixture = abrir({ titulo: 'Inativar fiscal', motivos: MOTIVOS, pedirDescricao: true });
       const campo = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
       campo.value = '  Licenca medica  ';
       campo.dispatchEvent(new Event('input'));
       fixture.componentInstance['motivo'].set('OUTRO');
       fixture.detectChanges();
       botaoInativar(fixture).click();

       expect(ref.close).toHaveBeenCalledWith({ motivo: 'OUTRO', descricao: 'Licenca medica' });
     });

     it('fiscal com descricao so de espacos: devolve so o motivo', () => {
       const fixture = abrir({ titulo: 'Inativar fiscal', motivos: MOTIVOS, pedirDescricao: true });
       const campo = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
       campo.value = '   ';
       campo.dispatchEvent(new Event('input'));
       fixture.componentInstance['motivo'].set('OUTRO');
       fixture.detectChanges();
       botaoInativar(fixture).click();

       expect(ref.close).toHaveBeenCalledWith({ motivo: 'OUTRO' });
     });
   });