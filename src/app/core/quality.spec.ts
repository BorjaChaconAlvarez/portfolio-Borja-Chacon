import { Quality } from './quality';

const feed = (quality: Quality, milliseconds: number, frames = 45) => {
  for (let i = 0; i < frames; i++) quality.sample(milliseconds);
};

describe('Quality', () => {
  it('no cambia si la animación va fluida', () => {
    const quality = new Quality();
    feed(quality, 16.7, 300);
    expect(quality.level).toBe(1);
  });

  it('baja el detalle si va a tirones, y se queda ahí cuando mejora', () => {
    const quality = new Quality();
    feed(quality, 40);
    expect(quality.level).toBe(0.75);
    feed(quality, 17, 300);
    expect(quality.level).toBe(0.75);
  });

  it('nota también los tirones sueltos', () => {
    const quality = new Quality();
    for (let i = 0; i < 45; i++) quality.sample(i % 3 ? 16.7 : 33.3);
    expect(quality.level).toBe(0.75);
  });

  it('sigue bajando si mejora pero no basta, con un mínimo', () => {
    const quality = new Quality();
    [90, 70, 50, 40, 30].forEach((ms) => feed(quality, ms));
    expect(quality.level).toBe(0.5);
  });

  it('recupera el detalle si bajarlo no sirve, como en el modo de bajo consumo', () => {
    const quality = new Quality();
    feed(quality, 33.3, 400);
    expect(quality.level).toBe(1);
  });

  it('no cuenta las pausas al cambiar de pestaña', () => {
    const quality = new Quality();
    feed(quality, 5000, 100);
    expect(quality.level).toBe(1);
  });
});
