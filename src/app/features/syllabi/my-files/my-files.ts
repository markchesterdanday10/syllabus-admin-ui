import { Component, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { TableQuery } from '../../../shared/data-table/table.model';
import { PageHeader } from '../../../shared/page-header/page-header';
import { SyllabiService } from '../syllabi.service';
import { SyllabusTable } from '../syllabus-list/syllabus-table';

@Component({
  imports: [MatButtonModule, PageHeader, RouterLink, SyllabusTable],
  selector: 'app-my-files',
  template: `
    <app-page-header heading="My files">
      <a matButton="filled" [routerLink]="[areaPath(), 'new']">Add syllabus</a>
    </app-page-header>
    <app-syllabus-table
      label="My files"
      emptyMessage="You have no syllabi yet. Select “Add syllabus” to submit your first one for review."
      [areaPath]="areaPath()"
      [load]="load"
      [showAuthor]="false"
    />
  `,
})
export class MyFiles {
  private readonly auth = inject(AuthService);
  private readonly syllabi = inject(SyllabiService);

  /** From the route. */
  readonly areaPath = input.required<string>();

  // Always sends an author, because reviewers would get everyone's syllabi without one.
  protected readonly load = (query: TableQuery) =>
    this.syllabi.list({
      ...query,
      filters: { ...query.filters, authorId: this.auth.user()?.id ?? '' },
    });
}
