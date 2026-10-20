import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { CrudService } from '../../../shared/crud/crud.service';
import { MensagemService } from '../../../shared/ui/mensagem.service';
import { CoordenadoriaService } from './coordenadoria.service';
import { CoordenadoriasComponent } from './coordenadorias.component';

const LISTA = [{ id: 3, oagId: 1, nome: 'Fiscalizacao', nomeado: { nome: 'Ana', cargo: 'Chefe' } }];

function abrir(confirma = true) {
  const servico = { listar: vi.fn(() => of(LISTA)), remover: vi.fn(() => of(undefined)) };
  const dialog = { open: vi.fn(() => ({ afterClosed: () => of(confirma) })) };
  TestBed.configureTestingModule({
    imports: [CoordenadoriasComponent],
    providers: [
      { provide: CrudService, useValue: { opcoes: () => of([{ valor: 1, label: 'INEMA' }]) } },
      { provide: CoordenadoriaService, useValue: servico },
      { provide: MatDialog, useValue: dialog },
      { provide: MensagemService, useValue: { sucesso: vi.fn() } },
    ],
  });
  const fixture = TestBed.createComponent(CoordenadoriasComponent);
  fixture.detectChanges();
  return { fixture, servico };
}

describe('CoordenadoriasComponent', () => {
  it('sem orgao escolhido: nao busca e o botao Nova fica desabilitado', () => {
    const { fixture, servico } = abrir();
    expect(servico.listar).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('button.nova').disabled).toBe(true);
  });

  it('escolhido o orgao: lista as coordenadorias dele', () => {
    const { fixture, servico } = abrir();
    fixture.componentInstance['escolher'](1);
    fixture.detectChanges();
    expect(servico.listar).toHaveBeenCalledWith(1);
    expect(fixture.nativeElement.querySelectorAll('tr.linha').length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Fiscalizacao');
  });

  it('remover: so chama o back depois de confirmar', () => {
    const { fixture, servico } = abrir(false);
    fixture.componentInstance['escolher'](1);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button.remover').click();
    expect(servico.remover).not.toHaveBeenCalled();
  });
});