import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Ambient } from '../core/ambient';
import { PROJECTS } from '../core/content';
import { Language } from '../core/language';
import { clamp } from '../core/motion';
import { Scene } from '../drawing/scene';

@Component({
  selector: 'app-projects',
  imports: [RouterLink, Scene],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Projects {
  protected readonly language = inject(Language);
  protected readonly projects = PROJECTS;

  private readonly ambient = inject(Ambient);
  private readonly section = viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly bar = viewChild.required<ElementRef<HTMLElement>>('bar');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => destroyRef.onDestroy(this.ambient.onFrame(() => this.slide())));
  }

  /** Al llegar con el teclado, lleva la página hasta el panel que recibe el foco. */
  protected reveal(event: FocusEvent, index: number) {
    if (!this.horizontal() || !(event.target as HTMLElement).matches(':focus-visible')) return;
    const section = this.section().nativeElement;
    const start = section.getBoundingClientRect().top + scrollY;
    const step = (section.offsetHeight - innerHeight) / (this.projects.length - 1);
    scrollTo({ top: start + step * index });
  }

  private horizontal() {
    return innerWidth > 800 && !this.ambient.reduced;
  }

  private slide() {
    const track = this.track().nativeElement;
    if (!this.horizontal()) {
      track.style.transform = '';
      return;
    }
    const { top, bottom, height } = this.section().nativeElement.getBoundingClientRect();
    if (top > innerHeight || bottom < 0) return;
    const progress = clamp(-top / (height - innerHeight));
    const distance = track.scrollWidth - document.documentElement.clientWidth;
    track.style.transform = `translate3d(${-progress * distance}px, 0, 0)`;
    this.bar().nativeElement.style.transform = `scaleX(${progress})`;
  }
}
