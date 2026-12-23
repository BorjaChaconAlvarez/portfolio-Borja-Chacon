import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { GITHUB_URL, LINKEDIN_URL } from '../core/content';
import { Language } from '../core/language';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Contact {
  protected readonly language = inject(Language);
  protected readonly github = GITHUB_URL;
  protected readonly linkedin = LINKEDIN_URL;
}
