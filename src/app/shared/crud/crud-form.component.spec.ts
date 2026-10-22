   import { ComponentFixture, TestBed } from '@angular/core/testing';
   import { CampoConfig } from './campo-config.model';
   import { CrudFormComponent } from './crud-form.component';
   import { provideHttpClient } from '@angular/common/http';
   import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

   const CAMPOS: CampoConfig[] = [
     { nome: 'nome', label: 'Nome', tipo: 'texto', obrigatorio: true, maxLength: 5 },
     { nome: 'contato.email', label: 'E-mail', tipo: 'email' },
     { nome: 'contato.telefone', label: 'Telefone', tipo: 'telefone' },
     { nome: 'dataInicio', label: 'Início', tipo: 'data' },
     { nome: 'area', label: 'Área', tipo: 'numero' },
     { nome: 'tipo', label: 'Tipo', tipo: 'selecao', opcoes: [{ valor: 'A', label: 'Opção A' }] },
     {
       nome: 'tipos',
       label: 'Tipos',
       tipo: 'selecao-multipla',
       obrigatorio: true,
       opcoes: [
         { valor: 1, label: 'Um' },
         { valor: 2, label: 'Dois' },
       ],
     },
   ];

    function abrir(valorInicial: object | null = null,campos: CampoConfig[] = CAMPOS,): ComponentFixture<CrudFormComponent> {
     TestBed.configureTestingModule({
       imports: [CrudFormComponent],
       providers: [provideHttpClient(), provideHttpClientTesting()],
     });
     const fixture = TestBed.createComponent(CrudFormComponent);
     fixture.componentRef.setInput('campos', campos);
     fixture.componentRef.setInput('valorInicial', valorInicial);
     fixture.detectChanges();
     return fixture;
   }

   const CAMPOS_COM_ORIGEM: CampoConfig[] = [
     {
       nome: 'oagId',
       label: 'OAG',
       tipo: 'selecao',
       obrigatorio: true,
       opcoesDe: { endpoint: '/api/orgaos-gestores', label: 'sigla' },
     },
   ];

   const OAGS = {
     conteudo: [
       { id: 1, dataCadastro: '2026-10-01T10:00:00', status: 'ATIVO', sigla: 'INEMA' },
       { id: 2, dataCadastro: '2026-10-01T10:00:00', status: 'INATIVO', sigla: 'SEMA' },
     ],
     pagina: 0,
     tamanho: 200,
     totalElementos: 2,
     totalPaginas: 1,
   };

   /** Abre a lista do select e devolve as opcoes (ficam numa camada fora do componente). */
   function abrirLista(fixture: ComponentFixture<CrudFormComponent>): HTMLElement[] {
     fixture.nativeElement.querySelector('.mat-mdc-select-trigger').click();
     fixture.detectChanges();
     return Array.from(document.querySelectorAll<HTMLElement>('mat-option'));
   }

   describe('CrudFormComponent', () => {
     it('monta um campo para cada item da configuracao', () => {
       const tela: HTMLElement = abrir().nativeElement;
       expect(tela.querySelectorAll('mat-form-field').length).toBe(7);
       expect(tela.textContent).toContain('Telefone');
     });

     it('campo aninhado vira grupo (contato.email)', () => {
       const form = abrir().componentInstance.form;
       expect(form.get('contato.email')).not.toBeNull();
       expect(Object.keys(form.value)).toContain('contato');
     });

     it('valor inicial: data ISO vira dd/MM/aaaa e telefone ganha mascara', () => {
       const form = abrir({
         nome: 'Alfa',
         contato: { telefone: '71988887777' },
         dataInicio: '2026-10-09',
         tipos: [1],
       }).componentInstance.form;
       expect(form.get('nome')?.value).toBe('Alfa');
       expect(form.get('contato.telefone')?.value).toBe('(71) 98888-7777');
       expect(form.get('dataInicio')?.value).toBe('09/10/2026');
       expect(form.get('tipos')?.value).toEqual([1]);
     });

     it('obrigatorio e tamanho maximo', () => {
       const form = abrir().componentInstance.form;
       expect(form.get('nome')?.hasError('required')).toBe(true);
       expect(form.get('tipos')?.hasError('required')).toBe(true);
       form.get('nome')?.setValue('Abcdef');
       expect(form.get('nome')?.hasError('maxlength')).toBe(true);
     });

     it('e-mail, data inexistente e telefone incompleto ficam invalidos', () => {
       const form = abrir().componentInstance.form;
       form.get('contato.email')?.setValue('sem-arroba');
       form.get('dataInicio')?.setValue('31022026');
       form.get('contato.telefone')?.setValue('7198');
       expect(form.get('contato.email')?.hasError('email')).toBe(true);
       expect(form.get('dataInicio')?.hasError('dataInvalida')).toBe(true);
       expect(form.get('contato.telefone')?.hasError('telefoneInvalido')).toBe(true);
     });

     it('aplica a mascara quando o valor muda', () => {
       const form = abrir().componentInstance.form;
       form.get('contato.telefone')?.setValue('71988887777');
       form.get('dataInicio')?.setValue('09102026');
       expect(form.get('contato.telefone')?.value).toBe('(71) 98888-7777');
       expect(form.get('dataInicio')?.value).toBe('09/10/2026');
     });

     it('valorParaEnvio: aninhado, data em ISO, texto aparado e vazio como null', () => {
       const fixture = abrir();
       const form = fixture.componentInstance.form;
       form.get('nome')?.setValue('  Alfa ');
       form.get('contato.email')?.setValue('a@b.com');
       form.get('dataInicio')?.setValue('09102026');
       form.get('area')?.setValue(12.5);
       form.get('tipos')?.setValue([2]);
       expect(fixture.componentInstance.valorParaEnvio()).toEqual({
         nome: 'Alfa',
         contato: { email: 'a@b.com', telefone: null },
         dataInicio: '2026-10-09',
         area: 12.5,
         tipo: null,
         tipos: [2],
       });
     });

     it('mostra a mensagem de erro embaixo do campo depois de tocado', () => {
       const fixture = abrir();
       fixture.componentInstance.form.markAllAsTouched();
       fixture.detectChanges();
       expect(fixture.nativeElement.textContent).toContain('Campo obrigatório.');
     });

     it('erros do back aparecem no campo certo, inclusive aninhado', () => {
        const fixture = abrir();
        fixture.componentInstance.aplicarErrosDoServidor([
        { campo: 'contato.email', mensagem: 'ja cadastrado' },
        { campo: 'inexistente', mensagem: 'ignorado' },
        ]);
        fixture.detectChanges();
        expect(fixture.componentInstance.form.get('contato.email')?.hasError('servidor')).toBe(true);
        expect(fixture.nativeElement.textContent).toContain('ja cadastrado');
     });
     
     it('erro do back numa lista (softwares[0].urlDownload) marca o campo do primeiro item', () => {
       const fixture = abrir(null, [{ nome: 'software.urlDownload', label: 'URL', tipo: 'texto' }]);
       fixture.componentInstance.aplicarErrosDoServidor([{ campo: 'softwares[0].urlDownload', mensagem: 'deve comecar com http:// ou https://' }]);
       expect(fixture.componentInstance.form.get('software.urlDownload')!.hasError('servidor')).toBe(true);
     });

     it('opcoesDe: busca as opcoes no back ao abrir e mostra no select', async () => {
       const fixture = abrir(null, CAMPOS_COM_ORIGEM);
       const backFalso = TestBed.inject(HttpTestingController);
       backFalso.expectOne('/api/orgaos-gestores?page=0&size=200').flush(OAGS);
       fixture.detectChanges();
       await fixture.whenStable();

       const opcoes = abrirLista(fixture);
       expect(opcoes.map((o) => o.textContent?.trim())).toEqual(['INEMA', 'SEMA (inativa)']);
       backFalso.verify();
     });

     it('RN20: opcao inativa fica desabilitada, mas o vinculo atual continua aparecendo', async () => {
       const fixture = abrir({ oagId: 2 }, CAMPOS_COM_ORIGEM);
       const backFalso = TestBed.inject(HttpTestingController);
       backFalso.expectOne('/api/orgaos-gestores?page=0&size=200').flush(OAGS);
       fixture.detectChanges();
       await fixture.whenStable();
       fixture.detectChanges();

       const tela: HTMLElement = fixture.nativeElement;
       expect(fixture.componentInstance.form.get('oagId')?.value).toBe(2);
       expect(tela.querySelector('.mat-mdc-select-value')?.textContent).toContain('SEMA (inativa)');

       const [inema, sema] = abrirLista(fixture);
       expect(inema.getAttribute('aria-disabled')).toBe('false');
       expect(sema.getAttribute('aria-disabled')).toBe('true');
       backFalso.verify();
     });
   describe('campo de senha e campo so no cadastro', () => {
       const CAMPOS_SENHA: CampoConfig[] = [
         { nome: 'nome', label: 'Nome', tipo: 'texto', obrigatorio: true },
         { nome: 'senhaInicial', label: 'Senha inicial', tipo: 'senha', obrigatorio: true, minLength: 8, maxLength: 72, somenteNoCadastro: true },
       ];

       it('senha: esconde o que se digita e avisa o tamanho minimo', () => {
         const fixture = abrir(null, CAMPOS_SENHA);
         expect(fixture.nativeElement.querySelector('input[type="password"]')).toBeTruthy();
         const senha = fixture.componentInstance.form.get('senhaInicial')!;
         senha.setValue('abc');
         senha.markAsTouched();
         fixture.detectChanges();
         expect(senha.hasError('minlength')).toBe(true);
         expect(fixture.nativeElement.textContent).toContain('Mínimo de 8 caracteres.');
       });

       it('somenteNoCadastro: no cadastro aparece e vai no envio exatamente como digitada', () => {
         const fixture = abrir(null, CAMPOS_SENHA);
         fixture.componentInstance.form.get('nome')!.setValue('Ana');
         fixture.componentInstance.form.get('senhaInicial')!.setValue(' Senha@2026 ');
         expect(fixture.componentInstance.valorParaEnvio()).toEqual({ nome: 'Ana', senhaInicial: ' Senha@2026 ' });
       });

       it('hora: mostra sem segundos e envia HH:mm', () => {
         const fixture = abrir({ id: 1, horaInicio: '08:00:00' }, [{ nome: 'horaInicio', label: 'Hora', tipo: 'hora' }]);
         expect(fixture.nativeElement.querySelector('input[type="time"]')).not.toBeNull();
         expect(fixture.componentInstance.form.get('horaInicio')!.value).toBe('08:00');
         fixture.componentInstance.form.get('horaInicio')!.setValue('09:30');
         expect(fixture.componentInstance.valorParaEnvio()).toEqual({ horaInicio: '09:30' });
       });

       it('somenteNoCadastro: na edicao o campo some, nao trava o Salvar e nao vai no envio', () => {
         const fixture = abrir({ id: 1, nome: 'Ana' }, CAMPOS_SENHA);
         expect(fixture.nativeElement.querySelector('input[type="password"]')).toBeNull();
         expect(fixture.componentInstance.form.valid).toBe(true);
         expect(fixture.componentInstance.valorParaEnvio()).toEqual({ nome: 'Ana' });
       });
     });
   });
