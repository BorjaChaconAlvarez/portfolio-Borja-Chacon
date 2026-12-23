import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

export const SECTIONS = ['projects', 'about', 'experience', 'skills', 'contact'] as const;
export type Section = (typeof SECTIONS)[number];

@Injectable({ providedIn: 'root' })
export class Sections {
  private readonly router = inject(Router);

  goTo(section: Section) {
    const target = document.getElementById(section);
    if (!target) {
      void this.router.navigate(['/'], { fragment: section });
      return;
    }
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  }
}
/** Falso si el clic pide otra pestaña o ventana: ese lo resuelve el navegador. */
export const isPlainClick = (event: MouseEvent) =>
  !(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey);
