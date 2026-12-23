import { ChangeDetectionStrategy, Component, afterNextRender, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { EDUCATION, GITHUB_URL, PROJECTS } from '../core/content';
import { lastUpdates } from '../core/github';
import { Language } from '../core/language';

@Component({
  selector: 'app-education',
  imports: [DatePipe],
  templateUrl: './education.html',
  styleUrl: './education.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Education {
  protected readonly language = inject(Language);
  protected readonly main = EDUCATION[0];
  protected readonly others = EDUCATION.slice(1);
  protected readonly repositories = PROJECTS.filter((project) => project.isPublic);
  protected readonly github = GITHUB_URL;
  /** Fecha del último cambio de cada repositorio. Si GitHub no responde, no se muestra. */
  protected readonly updated = signal<Record<string, string>>({});

  constructor() {
    afterNextRender(async () => this.updated.set(await lastUpdates()));
  }

  protected follow(event: PointerEvent) {
    const tile = (event.target as HTMLElement).closest<HTMLElement>('.tile');
    if (!tile) return;
    const { left, top } = tile.getBoundingClientRect();
    tile.style.setProperty('--x', `${event.clientX - left}px`);
    tile.style.setProperty('--y', `${event.clientY - top}px`);
  }
}
