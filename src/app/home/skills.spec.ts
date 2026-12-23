import { TestBed } from '@angular/core/testing';
import { Skills } from './skills';

describe('Skills', () => {
  const create = async () => {
    const fixture = TestBed.createComponent(Skills);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const button = (name: string) =>
      [...root.querySelectorAll('button')].find((b) => b.textContent?.trim() === name);
    const answer = () => root.querySelector('.answer')?.textContent?.replace(/\s+/g, ' ').trim();
    return { fixture, button, answer };
  };

  it('dice dónde se ha usado la tecnología elegida', async () => {
    const { fixture, button, answer } = await create();
    button('Java')?.click();
    await fixture.whenStable();
    expect(answer()).toBe('Java. La he usado en Econocom, Capgemini, CowMap y ZonaFit.');
  });

  it('vuelve a la ayuda al pulsarla otra vez', async () => {
    const { fixture, button, answer } = await create();
    button('Java')?.click();
    button('Java')?.click();
    await fixture.whenStable();
    expect(answer()).toContain('Pulsa una tecnología');
  });

  it('no ofrece pulsar una tecnología sin sitios conocidos', async () => {
    const { button } = await create();
    expect(button('MongoDB')).toBeUndefined();
  });
});
