import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { CV_FILE, GITHUB_URL, LINKEDIN_URL, PROJECTS } from '../core/content';
import { Language } from '../core/language';
import { SearchOption, filterOptions, moveSelection } from '../core/search';
import { SECTIONS, Sections } from '../core/sections';
import { Theme } from '../core/theme';

interface Option extends SearchOption {
  run: () => void;
}

const openTab = (url: string) => window.open(url, '_blank', 'noopener');

@Component({
  selector: 'app-palette',
  templateUrl: './palette.html',
  styleUrl: './palette.scss',
  host: { '(document:keydown)': 'shortcut($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Palette {
  protected readonly language = inject(Language);
  protected readonly query = signal('');
  protected readonly selected = signal(0);
  protected readonly results = computed(() => filterOptions(this.options(), this.query()));

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly router = inject(Router);
  private readonly sections = inject(Sections);
  private readonly theme = inject(Theme);

  private readonly options = computed<Option[]>(() => {
    const t = this.language.texts();
    return [
      ...PROJECTS.map(({ id, name }) => ({
        label: name,
        kind: t.project,
        run: () => void this.router.navigate(['/proyectos', id]),
      })),
      ...SECTIONS.map((section) => ({
        label: t[section],
        kind: t.section,
        run: () => this.sections.goTo(section),
      })),
      { label: t.cv, kind: t.link, run: () => openTab(new URL(CV_FILE, document.baseURI).href) },
      { label: 'GitHub', kind: t.link, run: () => openTab(GITHUB_URL) },
      { label: 'LinkedIn', kind: t.link, run: () => openTab(LINKEDIN_URL) },
      { label: t.theme, kind: t.setting, run: () => this.theme.toggle(innerWidth / 2, 0) },
      { label: t.changeLanguage, kind: t.setting, run: () => this.language.toggle() },
    ];
  });

  open() {
    this.type('');
    this.dialog().nativeElement.showModal();
  }

  protected type(text: string) {
    this.query.set(text);
    this.selected.set(0);
  }

  protected move(event: Event, step: number) {
    event.preventDefault();
    this.selected.update((now) => moveSelection(now, step, this.results().length));
    const id = `option-${this.selected()}`;
    document.getElementById(id)?.scrollIntoView({ block: 'nearest' });
  }

  protected choose(option: Option | undefined) {
    if (!option) return;
    this.dialog().nativeElement.close();
    option.run();
  }

  protected closeOutside(event: MouseEvent) {
    const dialog = this.dialog().nativeElement;
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    const inside =
      event.clientX >= left &&
      event.clientX <= right &&
      event.clientY >= top &&
      event.clientY <= bottom;
    if (!inside) dialog.close();
  }

  protected shortcut(event: KeyboardEvent) {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
    event.preventDefault();
    const dialog = this.dialog().nativeElement;
    if (dialog.open) dialog.close();
    else this.open();
  }
}
