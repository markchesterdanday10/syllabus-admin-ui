import { Component, inject, input, resource } from '@angular/core';
import { LoadState } from '../../../shared/load-state/load-state';
import { PageHeader } from '../../../shared/page-header/page-header';
import { FacultyService } from '../faculty.service';
import { FacultyForm } from './faculty-form';

@Component({
  imports: [FacultyForm, LoadState, PageHeader],
  selector: 'app-faculty-edit',
  styles: `
    dl {
      max-width: 640px;
      margin: 0 0 var(--app-space-lg);
    }

    dt {
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-label-large);
    }

    dd {
      margin: 0;
      font: var(--mat-sys-body-large);
      overflow-wrap: anywhere;
    }

    .note {
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-body-medium);
    }
  `,
  template: `
    <app-page-header heading="Edit faculty member" backLink="/faculty" backLabel="Faculty" />
    <app-load-state
      [loading]="person.isLoading()"
      [error]="person.error()"
      (retry)="person.reload()"
    />
    @if (person.hasValue()) {
      <dl>
        <dt>Email</dt>
        <dd>{{ person.value().email }}</dd>
        <dd class="note">Only the owner of the account can change its email.</dd>
      </dl>
      <app-faculty-form [person]="person.value()" />
    }
  `,
})
export class FacultyEdit {
  private readonly faculty = inject(FacultyService);

  /** From the route. */
  readonly id = input.required<string>();

  protected readonly person = resource({
    params: () => this.id(),
    loader: ({ params: id }) => this.faculty.get(id),
  });
}
