import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GITHUB_URL, PROJECTS, findProject } from '../core/content';
import { Language } from '../core/language';
import { Scene } from '../drawing/scene';

@Component({
  selector: 'app-project-page',
  imports: [RouterLink, Scene],
  templateUrl: './project-page.html',
  styleUrl: './project-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectPage {
  readonly id = input.required<string>();
  protected readonly language = inject(Language);
  protected readonly github = GITHUB_URL;
  protected readonly project = computed(() => findProject(this.id()) ?? PROJECTS[0]);
  protected readonly next = computed(
    () => PROJECTS[(PROJECTS.indexOf(this.project()) + 1) % PROJECTS.length],
  );
}
