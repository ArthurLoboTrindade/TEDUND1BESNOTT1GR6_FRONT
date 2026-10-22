   import { ComponentFixture, TestBed } from '@angular/core/testing';
   import { provideHttpClient } from '@angular/common/http';
   import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
   import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
   import { vi } from 'vitest';
   import { EntidadeBase } from '../../core/models/entidade-base.model';
   import { MensagemService } from '../ui/mensagem.service';
   import { CrudConfig } from './campo-config.model';
   import { CrudFormDialogComponent, DadosFormDialog } from './crud-form-dialog.component';

   interface Teste extends EntidadeBase {
     nome: string;
   }

   const CONFIG: CrudConfig<Teste> = {
     titulo: 'Testes',
     endpoint: '/api/teste',
     colunas: [],
     campos: [
       { nome: 'nome', label: 'Nome', tipo: 'texto', obrigatorio: true },
       { nome: 'contato.email', label: 'E-mail', tipo: 'email' },
     ],
   };

   describe('CrudFormDialogComponent', () => {
     let backFalso: HttpTestingController;
     const ref: { close: ReturnType<typeof vi.fn>; disableClose?: boolean } = { close: vi.fn() };
     const mensagem = { sucesso: vi.fn(), erro: vi.fn() };

     afterEach(() => backFalso.verify());

     function abrir(dados: DadosFormDialog<Teste>): ComponentFixture<CrudFormDialogComponent> {
       ref.close.mockClear();
       ref.disableClose = undefined;
       mensagem.sucesso.mockClear();
       TestBed.configureTestingModule({
         imports: [CrudFormDialogComponent],
         providers: [
           provideHttpClient(),
           provideHttpClientTesting(),
           { provide: MAT_DIALOG_DATA, useValue: dados },
           { provide: MatDialogRef, useValue: ref },
           { provide: MensagemService, useValue: mensagem },
         ],
       });
       backFalso = TestBed.inject(HttpTestingController);
       const fixture = TestBed.createComponent(CrudFormDialogComponent);
       fixture.detectChanges();
       return fixture;
     }

     function preencherNome(fixture: ComponentFixture<CrudFormDialogComponent>, nome: string): void {
       fixture.componentInstance['formulario']().form.get('nome')?.setValue(nome);
     }

     function clicarSalvar(fixture: ComponentFixture<CrudFormDialogComponent>): void {
       (fixture.nativeElement.querySelectorAll('button')[1] as HTMLButtonElement).click();
     }

     it('paraEnvio da configuracao ajusta o corpo antes do POST', () => {
       const fixture = abrir({ config: { ...CONFIG, paraEnvio: (valor) => ({ ...valor, extra: 1 }) } });
       preencherNome(fixture, 'Alfa');
       clicarSalvar(fixture);
       const req = backFalso.expectOne('/api/teste');
       expect(req.request.body).toEqual({ nome: 'Alfa', contato: { email: null }, extra: 1 });
       req.flush({});
     });

     it('cadastro: titulo "Novo"', () => {
       const fixture = abrir({ config: CONFIG });
       expect(fixture.nativeElement.textContent).toContain('Novo — Testes');
     });

     it('formulario invalido: nao chama o back e mostra o erro no campo', () => {
       const fixture = abrir({ config: CONFIG });
       clicarSalvar(fixture);
       fixture.detectChanges();
       expect(fixture.nativeElement.textContent).toContain('Campo obrigatório.');
       expect(ref.close).not.toHaveBeenCalled();
     });

     it('cadastro valido: POST com o valor do formulario, avisa e fecha com true', () => {
       const fixture = abrir({ config: CONFIG });
       preencherNome(fixture, 'Alfa');
       clicarSalvar(fixture);

       const req = backFalso.expectOne('/api/teste');
       expect(req.request.method).toBe('POST');
       expect(req.request.body).toEqual({ nome: 'Alfa', contato: { email: null } });
       req.flush({});
       expect(mensagem.sucesso).toHaveBeenCalledWith('Registro cadastrado.');
       expect(ref.close).toHaveBeenCalledWith(true);
     });

     it('edicao: titulo "Editar", campos preenchidos e PUT no id', () => {
       const item: Teste = { id: 7, nome: 'Beta', dataCadastro: '2026-10-01T10:00:00', status: 'ATIVO' };
       const fixture = abrir({ config: CONFIG, item });
       expect(fixture.nativeElement.textContent).toContain('Editar — Testes');
       expect(fixture.componentInstance['formulario']().form.get('nome')?.value).toBe('Beta');

       clicarSalvar(fixture);
       const req = backFalso.expectOne('/api/teste/7');
       expect(req.request.method).toBe('PUT');
       req.flush({});
       expect(mensagem.sucesso).toHaveBeenCalledWith('Registro atualizado.');
     });

     it('erro 400 do back: marca o campo e nao fecha', () => {
       const fixture = abrir({ config: CONFIG });
       preencherNome(fixture, 'Alfa');
       clicarSalvar(fixture);

       backFalso.expectOne('/api/teste').flush(
         { status: 400, mensagem: 'Campos invalidos.', campos: [{ campo: 'nome', mensagem: 'ja existe' }] },
         { status: 400, statusText: 'Bad Request' },
       );
       fixture.detectChanges();
       expect(ref.close).not.toHaveBeenCalled();
       expect(fixture.nativeElement.textContent).toContain('ja existe');
     });
   
     it('enquanto salva, Esc e clique fora nao fecham; se o back recusa, volta a permitir', () => {
       const fixture = abrir({ config: CONFIG });
       preencherNome(fixture, 'Alfa');
       clicarSalvar(fixture);

       const pedido = backFalso.expectOne('/api/teste');
       expect(ref.disableClose).toBe(true);

       pedido.flush({ status: 422, mensagem: 'Recusado.' }, { status: 422, statusText: 'Unprocessable Entity' });
       expect(ref.disableClose).toBe(false);
       expect(ref.close).not.toHaveBeenCalled();
     });
   });
