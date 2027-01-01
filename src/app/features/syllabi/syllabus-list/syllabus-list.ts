import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { AuthService } from '../../../core/auth/auth.service';
import { TableQuery } from '../../../shared/interface/table.interface';
import { PageHeader } from '../../../shared/page-header/page-header';
import { SyllabiService } from '../syllabi.service';
import { SyllabusTable } from './syllabus-table/syllabus-table';

@Component({
  imports: [HlmButton, PageHeader, RouterLink, SyllabusTable],
  selector: 'app-syllabus-list',
  template: `
    <app-page-header heading="Syllabi">
      @if (isAdmin()) {
        <a hlmBtn [routerLink]="[areaPath(), 'new']">Add syllabus</a>
      }
    </app-page-header>
    <app-syllabus-table
      label="Syllabi"
      emptyMessage="No syllabi yet."
      [areaPath]="areaPath()"
      [load]="load"
      [exportName]="isAdmin() ? 'syllabi' : undefined"
    />
  `,
})
export class SyllabusList {
  private readonly auth = inject(AuthService);
  private readonly syllabi = inject(SyllabiService);

  /** From the route. */
  readonly areaPath = input.required<string>();

  protected readonly isAdmin = computed(() => this.auth.user()?.role === 'administrator');

  protected readonly load = (query: TableQuery) => this.syllabi.list(query);
}
