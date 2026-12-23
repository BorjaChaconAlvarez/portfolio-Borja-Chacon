export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

/** Avance de 0 a 1 dentro del tramo [from, to]. */
export const span = (progress: number, from: number, to: number) =>
  clamp((progress - from) / (to - from));

export const easeOut = (x: number) => 1 - (1 - x) ** 3;

/** Banda diagonal del corte: `length` va de 0 a 1 y `half` es la mitad del grosor, en %. */
export function cutPath(length: number, half: number): string {
  const x = length * 100;
  const y = 65 - 30 * length;
  return `polygon(0 ${65 - half}%,${x}% ${y - half}%,${x}% ${y + half}%,0 ${65 + half}%)`;
}

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Coloca la ilustración (proporción 2:1): cubre el ancho y deja el sombrero por debajo del nombre. */
export function imageBox(viewWidth: number, viewHeight: number, nameBottom: number): Box {
  const width = Math.max(viewWidth, viewHeight * 0.62 * 2);
  const height = width / 2;
  const left = clamp((viewWidth - width) * 0.6, viewWidth - width, 0);
  const bottomAligned = viewHeight - height;
  const lowest = viewHeight - height * 0.78;
  const top = Math.min(lowest, Math.max(bottomAligned, nameBottom - height * 0.32));
  return { left, top, width, height };
}
