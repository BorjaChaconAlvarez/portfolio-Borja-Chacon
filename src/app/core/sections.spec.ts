import { isPlainClick } from './sections';

describe('isPlainClick', () => {
  it('deja al navegador los clics que abren otra pestaña', () => {
    expect(isPlainClick(new MouseEvent('click'))).toBe(true);
    expect(isPlainClick(new MouseEvent('click', { ctrlKey: true }))).toBe(false);
    expect(isPlainClick(new MouseEvent('click', { metaKey: true }))).toBe(false);
    expect(isPlainClick(new MouseEvent('click', { shiftKey: true }))).toBe(false);
  });
});
