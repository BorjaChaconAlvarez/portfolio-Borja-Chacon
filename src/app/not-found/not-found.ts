import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Language } from '../core/language';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="wide">
      <h1>404</h1>
      <p>{{ language.texts().notFound }}</p>
      <a class="button" routerLink="/">{{ language.texts().backHome }}</a>
    </section>
  `,
  styles: `
    section {
      min-height: 100svh;
      display: grid;
      align-content: center;
      justify-items: start;
      gap: 1.5rem;
    }
    h1 {
      font-size: clamp(7rem, 30vw, 28rem);
      color: var(--accent);
    }
    p {
      font-size: clamp(1.3rem, 2.6vw, 2.2rem);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {
  protected readonly language = inject(Language);
}
