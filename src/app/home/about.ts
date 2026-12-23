import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { Ambient } from '../core/ambient';
import { Language } from '../core/language';
import { clamp } from '../core/motion';

@Component({
  selector: 'app-about',
  templateUrl: './about.html',
  styleUrl: './about.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class About {
  protected readonly language = inject(Language);
  protected readonly paragraphs = computed(() => {
    const { bio, hobbies } = this.language.texts();
    return [bio, hobbies].map((text) => text.split(' '));
  });

  private readonly ambient = inject(Ambient);
  private readonly text = viewChild.required<ElementRef<HTMLElement>>('text');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => destroyRef.onDestroy(this.ambient.onFrame(() => this.light())));
  }

  /** Las palabras se iluminan según se baja. */
  private light() {
    const text = this.text().nativeElement;
    if (this.ambient.reduced) {
      text.querySelectorAll('.dim').forEach((word) => word.classList.remove('dim'));
      return;
    }
    const { top, bottom, height } = text.getBoundingClientRect();
    if (top > innerHeight || bottom < 0) return;
    const words = text.querySelectorAll('span');
    const lit = clamp((innerHeight * 0.82 - top) / (height + innerHeight * 0.12)) * words.length;
    words.forEach((word, i) => word.classList.toggle('dim', i >= lit));
  }
}
