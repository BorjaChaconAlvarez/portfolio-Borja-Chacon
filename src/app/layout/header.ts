import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { Ambient } from '../core/ambient';
import { Language } from '../core/language';
import { SECTIONS, Section, Sections, isPlainClick } from '../core/sections';
import { Theme } from '../core/theme';
import { Palette } from './palette';

@Component({
  selector: 'app-header',
  imports: [Palette],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  protected readonly language = inject(Language);
  protected readonly theme = inject(Theme);
  protected readonly sections = SECTIONS;
  protected readonly active = signal<Section | null>(null);
  protected readonly scrolled = signal(false);
  /** Sobre la ilustración de la portada, siempre oscura, el nombre va en claro. */
  protected readonly onDrawing = signal(false);
  private readonly navigation = inject(Sections);

  constructor() {
    const destroyRef = inject(DestroyRef);
    const ambient = inject(Ambient);
    afterNextRender(() => destroyRef.onDestroy(ambient.onFrame(() => this.follow())));
  }

  protected goTo(event: MouseEvent, section: Section) {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    this.navigation.goTo(section);
  }

  protected toggleTheme(button: HTMLElement) {
    const { left, top, width, height } = button.getBoundingClientRect();
    this.theme.toggle(left + width / 2, top + height / 2);
  }

  private follow() {
    let current: Section | null = null;
    for (const section of SECTIONS) {
      const element = document.getElementById(section);
      if (element && element.getBoundingClientRect().top < innerHeight / 2) current = section;
    }
    this.active.set(current);
    this.onDrawing.set(!!document.querySelector('app-hero'));
    this.scrolled.set(scrollY > innerHeight * 0.35);
  }
}
