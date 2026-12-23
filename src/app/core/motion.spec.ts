import { clamp, cutPath, imageBox, span } from './motion';

describe('movimiento', () => {
  it('limita un valor', () => {
    expect(clamp(-1)).toBe(0);
    expect(clamp(3)).toBe(1);
    expect(clamp(5, 0, 10)).toBe(5);
  });

  it('convierte un tramo del avance en un valor de 0 a 1', () => {
    expect(span(0.2, 0.3, 0.5)).toBe(0);
    expect(span(0.4, 0.3, 0.5)).toBeCloseTo(0.5);
    expect(span(0.9, 0.3, 0.5)).toBe(1);
  });

  it('dibuja el corte de izquierda a derecha', () => {
    expect(cutPath(1, 5)).toBe('polygon(0 60%,100% 30%,100% 40%,0 70%)');
  });
});

describe('imageBox', () => {
  it('cubre siempre todo el ancho', () => {
    for (const [w, h] of [
      [320, 568],
      [390, 844],
      [1024, 768],
      [1920, 1000],
    ]) {
      const box = imageBox(w, h, h * 0.3);
      expect(box.left).toBeLessThanOrEqual(0);
      expect(box.left + box.width).toBeGreaterThanOrEqual(w);
    }
  });

  it('baja el dibujo para que el nombre no pise el sombrero', () => {
    const box = imageBox(1366, 650, 320);
    expect(box.top + box.height * 0.35).toBeGreaterThan(320);
  });
});
