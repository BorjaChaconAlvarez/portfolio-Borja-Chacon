import { Injectable } from '@angular/core';
import { clamp } from './motion';
import { Quality } from './quality';

/** Un único bucle de animación para toda la página, con el puntero y la fuerza del viento. */
@Injectable({ providedIn: 'root' })
export class Ambient {
  readonly pointer = { x: 0, y: 0 };
  gust = 0;
  seconds = 0;
  reduced = false;
  readonly quality = new Quality();

  private readonly target = { x: 0, y: 0 };
  private readonly listeners = new Set<() => void>();
  private frame = 0;
  private lastScroll = 0;
  private lastX = 0;
  private ready = false;

  /** Solo en el navegador. Devuelve la función que cancela la suscripción. */
  onFrame(listener: () => void): () => void {
    this.start();
    this.listeners.add(listener);
    if (!this.frame) this.frame = requestAnimationFrame(this.tick);
    return () => this.listeners.delete(listener);
  }

  private start() {
    if (this.ready) return;
    this.ready = true;
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    this.reduced = query.matches;
    query.addEventListener('change', ({ matches }) => (this.reduced = matches));
    addEventListener(
      'pointermove',
      ({ clientX, clientY }) => {
        if (this.reduced) return;
        if (this.lastX) this.gust = Math.min(2.2, this.gust + Math.abs(clientX - this.lastX) / 900);
        this.lastX = clientX;
        this.target.x = (clientX / innerWidth) * 2 - 1;
        this.target.y = (clientY / innerHeight) * 2 - 1;
      },
      { passive: true },
    );
  }

  private readonly tick = (now: number) => {
    if (this.seconds) this.quality.sample(now - this.seconds * 1000);
    this.seconds = now / 1000;
    const speed = Math.abs(scrollY - this.lastScroll) / 60;
    this.lastScroll = scrollY;
    this.gust = clamp((this.gust + Math.min(1.6, speed)) * 0.965, 0, 2.2);
    this.pointer.x += (this.target.x - this.pointer.x) * 0.06;
    this.pointer.y += (this.target.y - this.pointer.y) * 0.06;
    this.listeners.forEach((listener) => listener());
    this.frame = this.listeners.size ? requestAnimationFrame(this.tick) : 0;
  };
}
