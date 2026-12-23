import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { JOBS } from '../core/content';
import { Language } from '../core/language';

@Component({
  selector: 'app-experience',
  templateUrl: './experience.html',
  styleUrl: './experience.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Experience {
  protected readonly language = inject(Language);
  protected readonly jobs = JOBS;
}
