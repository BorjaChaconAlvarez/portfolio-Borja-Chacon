import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { SKILLS, usedIn } from '../core/content';
import { Language } from '../core/language';

@Component({
  selector: 'app-skills',
  templateUrl: './skills.html',
  styleUrl: './skills.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Skills {
  protected readonly language = inject(Language);
  protected readonly groups = SKILLS.map(({ name, items }) => ({
    name,
    items: items.map((tech) => ({ tech, places: usedIn(tech) })),
  }));
  protected readonly chosen = signal<{ tech: string; places: string[] } | null>(null);
  protected readonly places = computed(() =>
    new Intl.ListFormat(this.language.current()).format(this.chosen()?.places ?? []),
  );

  protected choose(item: { tech: string; places: string[] }) {
    this.chosen.update((now) => (now?.tech === item.tech ? null : item));
  }
}
