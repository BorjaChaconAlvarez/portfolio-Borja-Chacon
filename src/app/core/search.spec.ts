import { filterOptions, moveSelection } from './search';

const options = [
  { label: 'CowMap', kind: 'Proyecto' },
  { label: 'Tecnologías', kind: 'Sección' },
];

describe('filterOptions', () => {
  it('lo devuelve todo si no se escribe nada', () => {
    expect(filterOptions(options, '  ')).toHaveLength(2);
  });

  it('ignora tildes y mayúsculas', () => {
    expect(filterOptions(options, 'TECNOLOGIAS')).toEqual([options[1]]);
  });

  it('busca también por el tipo', () => {
    expect(filterOptions(options, 'proy')).toEqual([options[0]]);
  });
});

describe('moveSelection', () => {
  it('da la vuelta al llegar al final y al principio', () => {
    expect(moveSelection(1, 1, 2)).toBe(0);
    expect(moveSelection(0, -1, 2)).toBe(1);
  });

  it('se queda en cero si no hay resultados', () => {
    expect(moveSelection(0, 1, 0)).toBe(0);
  });
});
