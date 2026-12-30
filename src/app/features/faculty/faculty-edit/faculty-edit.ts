import { Component, inject, input, resource } from '@angular/core';
import { DetailList } from '../../../shared/detail-list/detail-list';
import { LoadState } from '../../../shared/load-state/load-state';
import { PageHeader } from '../../../shared/page-header/page-header';
import { FacultyService } from '../faculty.service';
import { FacultyForm } from './faculty-form';

@Component({
  imports: [DetailList, FacultyForm, LoadState, PageHeader],
  selector: 'app-faculty-edit',
  template: `
    <app-page-header heading="Edit faculty member" backLink="/faculty" backLabel="Faculty" />
    <app-load-state
      [loading]="person.isLoading()"
      [error]="person.error()"
      (retry)="person.reload()"
    />
    @if (person.hasValue()) {
      <dl appDetailList class="mb-6 max-w-160">
        <div class="col-span-full">
          <dt>Email</dt>
          <dd>{{ person.value().email }}</dd>
          <dd class="text-xs/relaxed text-muted-foreground">
            Only the owner of the account can change its email.
          </dd>
        </div>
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
