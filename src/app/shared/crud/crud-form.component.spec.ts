   import { ComponentFixture, TestBed } from '@angular/core/testing';
   import { CampoConfig } from './campo-config.model';
   import { CrudFormComponent } from './crud-form.component';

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

   function abrir(valorInicial: object | null = null): ComponentFixture<CrudFormComponent> {
     TestBed.configureTestingModule({ imports: [CrudFormComponent] });
     const fixture = TestBed.createComponent(CrudFormComponent);
     fixture.componentRef.setInput('campos', CAMPOS);
     fixture.componentRef.setInput('valorInicial', valorInicial);
     fixture.detectChanges();
     return fixture;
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

   });