import { clamp } from '../core/motion';
import { ProjectId } from '../core/content';

export interface Inks {
  fg: string;
  bg: string;
  accent: string;
}

/** Lo que necesita una escena: lienzo, tamaño, segundos y puntero (de -1 a 1). */
export interface Stage {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  time: number;
  pointer: { x: number; y: number };
  inks: Inks;
}

type Point3 = [number, number, number];
type Point2 = [number, number];
/** Punto proyectado: x, y en pantalla y profundidad. */
type Projected = [number, number, number];

const TURN = Math.PI * 2;

/** Azar repetible: el mismo número da siempre el mismo resultado. */
const noise = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

const rotate = ([x, y, z]: Point3, yaw: number, pitch: number): Point3 => {
  const rx = x * Math.cos(yaw) + z * Math.sin(yaw);
  const rz = -x * Math.sin(yaw) + z * Math.cos(yaw);
  return [
    rx,
    y * Math.cos(pitch) - rz * Math.sin(pitch),
    y * Math.sin(pitch) + rz * Math.cos(pitch),
  ];
};

const camera =
  (cx: number, cy: number, scale: number, yaw: number, pitch: number, distance: number) =>
  (point: Point3): Projected => {
    const [x, y, z] = rotate(point, yaw, pitch);
    const k = (scale * distance) / (distance + z);
    return [cx + x * k, cy + y * k, z];
  };

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function polygon(
  ctx: CanvasRenderingContext2D,
  points: readonly (Point2 | Projected)[],
  fill: string | null,
  stroke: string | null,
  width = 2,
) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function line(ctx: CanvasRenderingContext2D, [ax, ay]: Point2, [bx, by]: Point2) {
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TURN);
  ctx.fill();
}

const flat = ([x, y]: Projected): Point2 => [x, y];

const signedArea = (points: Projected[]) =>
  points.reduce((sum, [x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    return sum + x * ny - nx * y;
  }, 0);

/** Contorno que envuelve un grupo de puntos. */
function hull(points: Projected[]): Projected[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: Projected[]) => {
    const out: Projected[] = [];
    for (const p of list) {
      while (out.length > 1) {
        const a = out[out.length - 2];
        const b = out[out.length - 1];
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

// Kura: una estantería de la que van saliendo tomos.
const BOOKS = (() => {
  let left = -2.35;
  return range(13).map((i) => {
    const width = 0.24 + noise(i + 3) * 0.17;
    const book = { i, left, right: left + width - 0.03, tall: 1.55 + noise(i + 20) * 0.45 };
    left += width + 0.02;
    return book;
  });
})();

function kura({ ctx, width, height, time, pointer, inks }: Stage) {
  const scale = Math.min(width / 6.1, height / 2.75);
  const yaw = -0.62 + pointer.x * 0.5 + Math.sin(time * 0.5) * 0.05;
  const see = camera(width * 0.5, height * 0.52, scale, yaw, 0.2 + pointer.y * 0.22, 6);
  const floor = 1;
  const shelf: Point3[] = [
    [-2.6, floor, -0.95],
    [2.6, floor, -0.95],
    [2.6, floor, 0.75],
    [-2.6, floor, 0.75],
  ];
  polygon(ctx, shelf.map(see), null, inks.fg);

  const farFirst = [...BOOKS].sort((a, b) => see([b.right, 0, 0])[2] - see([a.right, 0, 0])[2]);
  for (const { i, left, right, tall } of farFirst) {
    const out = Math.max(0, Math.sin(time * 0.55 - i * 0.8)) ** 16 * 0.75;
    const top = floor - tall;
    const front = -0.75 - out;
    const back = 0.65 - out;
    const pulled = out > 0.05;
    const inverted = i % 4 === 1;
    const cover = pulled ? inks.accent : inverted ? inks.fg : inks.bg;
    const detail = pulled || inverted ? inks.bg : inks.fg;
    const side = (x: number) =>
      (
        [
          [x, top, front],
          [x, top, back],
          [x, floor, back],
          [x, floor, front],
        ] as Point3[]
      ).map(see);

    if (signedArea(side(left)) < 0) polygon(ctx, side(left), cover, inks.fg);
    if (signedArea(side(right)) > 0) polygon(ctx, side(right), cover, inks.fg);
    const pages: Point3[] = [
      [left, top, front],
      [right, top, front],
      [right, top, back],
      [left, top, back],
    ];
    polygon(ctx, pages.map(see), inks.fg, inks.fg, 1);
    const spine: Point3[] = [
      [left, top, front],
      [right, top, front],
      [right, floor, front],
      [left, floor, front],
    ];
    polygon(ctx, spine.map(see), cover, pulled ? inks.accent : inks.fg);

    const middle = (left + right) / 2;
    const at = (x: number, y: number) => flat(see([x, top + tall * y, front]));
    ctx.strokeStyle = detail;
    ctx.lineWidth = 2;
    line(ctx, at(left + 0.05, 0.16), at(right - 0.05, 0.16));
    line(ctx, at(left + 0.05, 0.21), at(right - 0.05, 0.21));
    line(ctx, at(middle, 0.32), at(middle, 0.74));
    ctx.fillStyle = detail;
    const [mx, my] = see([middle, floor - 0.16, front]);
    dot(ctx, mx, my, scale * 0.035);
  }
}

// Ohara: notas conectadas entre sí.
const NOTES: Point3[] = range(54).map((i) => {
  const y = 1 - (2 * (i + 0.5)) / 54;
  const ring = Math.sqrt(1 - y * y);
  const angle = i * 2.39996;
  const reach = 0.55 + noise(i) * 0.55;
  return [Math.cos(angle) * ring * reach, y * reach, Math.sin(angle) * ring * reach];
});

const LINKS: Point2[] = (() => {
  const links: Point2[] = [];
  NOTES.forEach((a, i) => {
    NOTES.map((b, j) => ({ j, d: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }))
      .sort((x, y) => x.d - y.d)
      .slice(1, 4)
      .forEach(({ j }) => {
        if (!links.some(([from, to]) => from === j && to === i)) links.push([i, j]);
      });
  });
  return links;
})();

function ohara({ ctx, width, height, time, pointer, inks }: Stage) {
  const scale = Math.min(width * 0.47, height * 0.5);
  const nodes = NOTES.map((note) => {
    const [x, y, z] = rotate(note, time * 0.16 + pointer.x * 1.1, 0.25 + pointer.y * 0.5);
    const k = 2.6 / (2.6 + z);
    return { x: width / 2 + x * scale * k * 1.25, y: height / 2 + y * scale * k * 0.92, z, k };
  });

  LINKS.forEach(([from, to], n) => {
    const a = nodes[from];
    const b = nodes[to];
    const between = (t: number): Point2 => [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t];
    ctx.globalAlpha = clamp(0.6 - (a.z + b.z) * 0.25, 0.12, 1);
    ctx.strokeStyle = inks.fg;
    ctx.lineWidth = 1.3;
    line(ctx, [a.x, a.y], [b.x, b.y]);
    const signal = (time * 0.35 + noise(n) * 5) % 5;
    if (signal < 1) {
      ctx.globalAlpha = 1;
      ctx.strokeStyle = inks.accent;
      ctx.lineWidth = 3.5;
      line(ctx, between(Math.max(0, signal - 0.3)), between(signal));
    }
  });

  ctx.globalAlpha = 1;
  nodes
    .map((node, i) => ({ ...node, i }))
    .sort((a, b) => b.z - a.z)
    .forEach(({ x, y, z, k, i }) => {
      const highlighted = i % 9 === 4;
      ctx.fillStyle = highlighted ? inks.accent : z > 0.25 ? inks.bg : inks.fg;
      ctx.strokeStyle = highlighted ? inks.accent : inks.fg;
      ctx.lineWidth = 1.5;
      dot(ctx, x, y, scale * (0.014 + noise(i + 9) ** 3 * 0.045) * k);
      ctx.stroke();
    });
}

// CowMap: un relieve con marcadores.
const hills = (x: number, z: number) =>
  Math.sin(x * 1.3 + z * 0.7) * 0.5 +
  Math.sin(x * 0.6 - z * 1.5 + 2) * 0.6 +
  Math.sin(x * 2.7 + z * 2.2) * 0.18;

const PINS = [
  { x: 0.4, z: 0.3, size: 1 },
  { x: -1.5, z: -0.7, size: 0.6 },
  { x: 1.8, z: -1, size: 0.6 },
];

function cowmap({ ctx, width, height, time, pointer, inks }: Stage) {
  const scale = Math.min(width / 5.6, height / 2.9);
  const yaw = pointer.x * 0.45 + Math.sin(time * 0.2) * 0.12;
  const see = camera(width * 0.5, height * 0.6, scale, yaw, 0.78 + pointer.y * 0.2, 7);
  const ground = (x: number, z: number) =>
    see([x, -Math.max(-0.55, hills(x + time * 0.12, z)) * 0.62, z]);
  const small = width < 600;
  const rows = small ? 20 : 30;
  const steps = small ? 28 : 44;

  for (let row = 0; row <= rows; row++) {
    const z = 2.6 - (row * 5.2) / rows;
    const ridge = range(steps + 1).map((i) => flat(ground(-3.1 + (i * 6.2) / steps, z)));
    const first = ridge[0];
    const last = ridge[steps];
    const depth = height * 0.16;
    ctx.globalAlpha = 1;
    polygon(
      ctx,
      [...ridge, [last[0], last[1] + depth], [first[0], first[1] + depth]],
      inks.bg,
      null,
    );
    ctx.globalAlpha = 0.35 + (0.65 * row) / rows;
    ctx.strokeStyle = inks.fg;
    ctx.lineWidth = 1 + row / rows;
    ctx.beginPath();
    ridge.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }

  PINS.forEach(({ x, z, size }, n) => {
    const [px, py] = ground(x, z);
    const radius = scale * 0.2 * size;
    const head = py - radius * 2.1 - Math.abs(Math.sin(time * 1.6 + n)) * radius * 0.35;
    const wave = (time * 0.6 + n * 0.3) % 1;
    ctx.globalAlpha = 1 - wave;
    ctx.strokeStyle = inks.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(px, py, radius * 2.4 * wave, radius * 1.2 * wave, 0, 0, TURN);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = inks.accent;
    ctx.beginPath();
    ctx.arc(px, head, radius, Math.PI * 0.85, Math.PI * 0.15);
    ctx.lineTo(px, head + radius * 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = inks.bg;
    dot(ctx, px, head, radius * 0.4);
  });
}

// ZonaFit: una mancuerna hecha de cilindros.
type Part = 'bar' | 'plate' | 'smallPlate';
const CYLINDERS: { from: number; to: number; radius: number; part: Part }[] = [
  { from: -0.95, to: 0.95, radius: 0.075, part: 'bar' },
  { from: -1.28, to: -0.98, radius: 1.02, part: 'plate' },
  { from: 0.98, to: 1.28, radius: 1.02, part: 'plate' },
  { from: -1.53, to: -1.31, radius: 0.74, part: 'smallPlate' },
  { from: 1.31, to: 1.53, radius: 0.74, part: 'smallPlate' },
  { from: -2.05, to: -1.55, radius: 0.1, part: 'bar' },
  { from: 1.55, to: 2.05, radius: 0.1, part: 'bar' },
];

function zonafit({ ctx, width, height, time, pointer, inks }: Stage) {
  const scale = Math.min(width / 5.2, height / 2.5);
  const yaw = 0.42 + Math.sin(time * 0.45) * 0.22 + pointer.x * 0.55;
  const pitch = 0.14 + pointer.y * 0.3;
  const see = camera(width / 2, height / 2, scale, yaw, pitch, 6);
  const circle = (x: number, radius: number, cy = 0, cz = 0, points = 48) =>
    range(points).map((i) => {
      const angle = (i / points) * TURN;
      return see([x, cy + Math.cos(angle) * radius, cz + Math.sin(angle) * radius]);
    });
  const depth = (c: { from: number; to: number }) => see([(c.from + c.to) / 2, 0, 0])[2];
  const rightEndIsNear = rotate([1, 0, 0], yaw, pitch)[2] < 0;

  for (const c of [...CYLINDERS].sort((a, b) => depth(b) - depth(a))) {
    const fill = { bar: inks.fg, plate: inks.bg, smallPlate: inks.accent }[c.part];
    const edge = c.part === 'smallPlate' ? inks.accent : inks.fg;
    const near = rightEndIsNear ? c.to : c.from;
    polygon(ctx, hull([...circle(c.from, c.radius), ...circle(c.to, c.radius)]), fill, edge, 2.5);
    polygon(
      ctx,
      circle(near, c.radius),
      c.part === 'plate' ? inks.fg : fill,
      c.part === 'smallPlate' ? inks.bg : edge,
    );
    if (c.part === 'plate') {
      polygon(ctx, circle(near, c.radius * 0.8), null, inks.bg);
      for (const i of range(6)) {
        const angle = time * 0.8 + (i * TURN) / 6;
        const reach = c.radius * 0.58;
        const hole = circle(near, 0.11, Math.cos(angle) * reach, Math.sin(angle) * reach, 18);
        polygon(ctx, hole, inks.bg, null);
      }
    }
    if (c.part !== 'bar') polygon(ctx, circle(near, 0.16), inks.bg, null);
  }
}

export const SCENES: Record<ProjectId, (stage: Stage) => void> = { kura, ohara, cowmap, zonafit };
