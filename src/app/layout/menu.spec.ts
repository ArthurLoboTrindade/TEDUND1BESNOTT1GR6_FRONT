import { gruposDoMenu, itensDoMenu } from './menu';

function rotulos(perfis: Parameters<typeof itensDoMenu>[0]): string[] {
  return itensDoMenu(perfis).map((item) => item.rotulo);
}

describe('menu por perfil', () => {
  it('Administrador ve os cadastros e nao ve os pontos (RF03, RNF25)', () => {
    const itens = rotulos(['ADMINISTRADOR']);
    expect(itens).toContain('Tipos de manejo');
    expect(itens).toContain('Fiscais');
    expect(itens).not.toContain('Pontos de monitoramento');
  });

  it('Usuario ve so as solicitacoes dele e os relatorios', () => {
    expect(rotulos(['USUARIO'])).toEqual(['Uso de pontos', 'Instalações', 'Relatórios']);
  });

  it('perfis acumulam: Administrador + Colaborador ve os dois, sem repetir (RF04)', () => {
    const itens = rotulos(['ADMINISTRADOR', 'COLABORADOR']);
    expect(itens).toContain('Tipos de manejo');
    expect(itens).toContain('Pontos de monitoramento');
    expect(itens.filter((r) => r === 'Relatórios').length).toBe(1);
  });

  it('sem perfil, menu vazio', () => {
    expect(itensDoMenu([])).toEqual([]);
  });

  it('agrupa na ordem do menu', () => {
    const grupos = gruposDoMenu(['COLABORADOR']);
    expect(grupos.map((g) => g.grupo)).toEqual(['Monitoramento', 'Relatórios']);
    expect(grupos[0].itens.length).toBe(3);
  });
});