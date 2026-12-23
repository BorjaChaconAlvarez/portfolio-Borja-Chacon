import { ChangeDetectionStrategy, Component, afterNextRender, effect, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, skip } from 'rxjs';
import { Language } from './core/language';
import { Header } from './layout/header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header],
  template: `
    <button type="button" class="skip" (click)="skip()">{{ language.texts().skip }}</button>
    <app-header />
    <main id="content" tabindex="-1"><router-outlet /></main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly language = inject(Language);

  constructor() {
    const meta = inject(Meta);
    effect(() => {
      const content = this.language.texts().description;
      meta.updateTag({ name: 'description', content });
      meta.updateTag({ property: 'og:description', content });
    });
    afterNextRender(() => this.language.restore());

    // Al cambiar de página, el teclado y el lector de pantalla empiezan por el contenido nuevo.
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        skip(1),
      )
      .subscribe(() => document.getElementById('content')?.focus({ preventScroll: true }));
  }

  protected skip() {
    const main = document.getElementById('content');
    main?.focus({ preventScroll: true });
    main?.scrollIntoView();
  }
}
