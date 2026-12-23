import { ApplicationRef, DOCUMENT, Injectable, inject, signal } from '@angular/core';

type ThemeName = 'dark' | 'light';

/** `index.html` aplica el tema guardado antes de pintar; aquí se lee y se cambia. */
@Injectable({ providedIn: 'root' })
export class Theme {
  private readonly document = inject(DOCUMENT);
  private readonly app = inject(ApplicationRef);
  private readonly root = this.document.documentElement;
  readonly current = signal<ThemeName>(this.root.dataset?.['theme'] === 'light' ? 'light' : 'dark');

  /** El tema nuevo se abre en círculo desde el punto indicado. */
  toggle(x: number, y: number) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm || !this.document.startViewTransition) {
      this.apply();
      return;
    }
    this.root.classList.add('theme-change');
    const transition = this.document.startViewTransition(() => {
      this.apply();
      this.app.tick();
    });
    const radius = Math.hypot(innerWidth, innerHeight);
    transition.ready
      .then(() =>
        this.root.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          {
            duration: 650,
            easing: 'cubic-bezier(.16,1,.3,1)',
            pseudoElement: '::view-transition-new(root)',
          },
        ),
      )
      .catch(() => undefined);
    transition.finished.finally(() => this.root.classList.remove('theme-change'));
  }

  private apply() {
    const next = this.current() === 'dark' ? 'light' : 'dark';
    this.current.set(next);
    this.root.dataset['theme'] = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Sin almacenamiento (modo privado), el tema dura lo que la visita.
    }
  }
}
