import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { AuthService } from '../../../core/auth/auth.service';
import { TableQuery } from '../../../shared/interface/table.interface';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { SyllabiService } from '../syllabi.service';
import { SyllabusTableComponent } from '../syllabus-list/syllabus-table/syllabus-table.component';

@Component({
  imports: [HlmButton, PageHeaderComponent, RouterLink, SyllabusTableComponent],
  selector: 'app-my-files',
  templateUrl: './my-files.component.html',
})
export class MyFilesComponent {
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
