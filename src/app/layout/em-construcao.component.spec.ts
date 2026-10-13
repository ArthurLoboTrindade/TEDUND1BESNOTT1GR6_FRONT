import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EmConstrucaoComponent } from './em-construcao.component';

describe('EmConstrucaoComponent', () => {
  it('avisa que a tela ainda esta sendo feita', () => {
    TestBed.configureTestingModule({ imports: [EmConstrucaoComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(EmConstrucaoComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Em construção');
  });
});