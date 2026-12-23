import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { Ambient } from '../core/ambient';
import { CV_FILE } from '../core/content';
import { Language } from '../core/language';
import { clamp, cutPath, easeOut, imageBox, span } from '../core/motion';
import { Sections, isPlainClick } from '../core/sections';
import { Wind, createWind } from '../drawing/wind';

@Component({
  selector: 'app-hero',
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero {
  protected readonly language = inject(Language);
  protected readonly cvFile = CV_FILE;
  protected readonly words = [
    { letters: [...'Borja'], start: 0 },
    { letters: [...'Chacón'], start: 5 },
  ];

  private readonly ambient = inject(Ambient);
  private readonly sections = inject(Sections);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly sky = viewChild.required<ElementRef<HTMLElement>>('sky');
  private readonly image = viewChild.required<ElementRef<HTMLImageElement>>('image');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly intro = viewChild.required<ElementRef<HTMLElement>>('intro');
  private readonly name = viewChild.required<ElementRef<HTMLElement>>('name');
  private readonly cut = viewChild.required<ElementRef<HTMLElement>>('cut');
  private readonly opening = viewChild.required<ElementRef<HTMLElement>>('opening');
  private wind: Wind | null = null;
  private stillDrawn = false;
  private level = 1;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const image = this.image().nativeElement;
      const observer = new ResizeObserver(() => this.layout());
      observer.observe(this.sky().nativeElement);
      observer.observe(this.name().nativeElement);
      const stop = this.ambient.onFrame(() => this.draw());
      let alive = true;
      destroyRef.onDestroy(() => {
        alive = false;
        stop();
        observer.disconnect();
        this.wind?.destroy();
      });
      image
        .decode()
        .then(() => {
          if (!alive) return;
          this.wind = createWind(this.canvas().nativeElement, image);
          this.canvas().nativeElement.hidden = !this.wind;
          this.layout();
        })
        .catch(() => undefined);
    });
  }

  protected write(event: MouseEvent) {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    this.sections.goTo('contact');
  }

  private layout() {
    const { clientWidth, clientHeight } = this.sky().nativeElement;
    const name = this.name().nativeElement;
    const box = imageBox(clientWidth, clientHeight, name.offsetTop + name.offsetHeight);
    const style = this.image().nativeElement.style;
    for (const side of ['left', 'top', 'width', 'height'] as const) style[side] = `${box[side]}px`;
    this.wind?.resize(clientWidth, clientHeight, box, this.ambient.quality.level);
    this.level = this.ambient.quality.level;
    this.stillDrawn = false;
  }

  private draw() {
    const { top, bottom, height } = this.stage().nativeElement.getBoundingClientRect();
    if (bottom < -10) return;
    const { reduced, seconds, gust } = this.ambient;
    const progress = reduced ? 0 : clamp(-top / (height - innerHeight));

    // Cuando el corte ya ha tapado la ilustración, no se dibuja.
    const covered = progress > 0.8;
    if (!covered && (!reduced || !this.stillDrawn)) {
      if (this.level !== this.ambient.quality.level) this.layout();
      this.wind?.draw(seconds, gust, 1.02 + progress * 0.5);
      this.stillDrawn = !!this.wind;
    }
    const intro = this.intro().nativeElement;
    if (reduced) {
      intro.removeAttribute('style');
      return;
    }
    intro.style.transform = `translateY(${-span(progress, 0, 0.5) * 12}vh)`;
    intro.style.opacity = `${1 - span(progress, 0.3, 0.5)}`;
    intro.style.visibility = progress < 0.5 ? 'visible' : 'hidden';

    const length = easeOut(span(progress, 0.26, 0.36));
    const thickness = 0.35 + easeOut(span(progress, 0.38, 0.62)) * 72 * span(progress, 0.38, 0.6);
    const open = span(progress, 0.46, 0.74) ** 1.5 * 72;
    this.cut().nativeElement.style.clipPath = length ? cutPath(length, thickness) : '';
    this.opening().nativeElement.style.clipPath = open ? cutPath(1, open) : '';
  }
}
