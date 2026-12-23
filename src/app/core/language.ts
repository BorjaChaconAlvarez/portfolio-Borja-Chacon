import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';
import { Localized } from './content';
import { Lang, TEXTS } from './texts';

@Injectable({ providedIn: 'root' })
export class Language {
  private readonly root = inject(DOCUMENT).documentElement;
  readonly current = signal<Lang>('es');
  readonly texts = computed(() => TEXTS[this.current()]);

  pick(text: Localized): string {
    return text[this.current()];
  }

  /** Idioma guardado o, en la primera visita, el del navegador. Solo en el navegador. */
  restore() {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem('lang');
    } catch {
      // Sin almacenamiento, se usa el idioma del navegador.
    }
    this.use(saved === 'es' || saved === 'en' ? saved : languageFor(navigator.language));
  }

  toggle() {
    const next = this.current() === 'es' ? 'en' : 'es';
    this.use(next);
    try {
      localStorage.setItem('lang', next);
    } catch {
      // Sin almacenamiento, el idioma dura lo que la visita.
    }
  }

  private use(lang: Lang) {
    this.current.set(lang);
    this.root.lang = lang;
  }
}

export const languageFor = (browser: string): Lang => (/^es\b/i.test(browser) ? 'es' : 'en');
