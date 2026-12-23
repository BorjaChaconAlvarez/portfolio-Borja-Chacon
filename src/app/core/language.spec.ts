import { TestBed } from '@angular/core/testing';
import { Language, languageFor } from './language';

describe('idioma', () => {
  beforeEach(() => localStorage.clear());

  it('usa español solo si el navegador está en español', () => {
    expect(languageFor('es-MX')).toBe('es');
    expect(languageFor('en-US')).toBe('en');
    expect(languageFor('et')).toBe('en');
  });

  it('cambia el idioma, lo anota en la página y lo recuerda', () => {
    const language = TestBed.inject(Language);
    language.toggle();
    expect(language.texts().projects).toBe('Projects');
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem('lang')).toBe('en');
  });

  it('respeta el idioma guardado', () => {
    localStorage.setItem('lang', 'es');
    const language = TestBed.inject(Language);
    language.restore();
    expect(language.current()).toBe('es');
  });
});
