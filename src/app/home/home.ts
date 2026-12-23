import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Language } from '../core/language';
import { About } from './about';
import { Contact } from './contact';
import { Education } from './education';
import { Experience } from './experience';
import { Hero } from './hero';
import { Projects } from './projects';
import { Skills } from './skills';

@Component({
  selector: 'app-home',
  imports: [Hero, Projects, About, Experience, Education, Skills, Contact],
  template: `
    <app-hero />
    <app-projects />
    <app-about />
    <app-experience />
    <app-education />
    <app-skills />
    <app-contact />
    <p class="wide end">{{ language.texts().toBeContinued }}</p>
  `,
  styles: '.end { padding-block: 3rem 6rem; font-weight: 700; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  protected readonly language = inject(Language);
}
