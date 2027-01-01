import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { AuthService } from '../../../core/auth/auth.service';
import { TableQuery } from '../../../shared/interface/table.interface';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { SyllabiService } from '../syllabi.service';
import { SyllabusTableComponent } from './syllabus-table/syllabus-table.component';

@Component({
  imports: [HlmButton, PageHeaderComponent, RouterLink, SyllabusTableComponent],
  selector: 'app-syllabus-list',
  templateUrl: './syllabus-list.component.html',
})
export class SyllabusListComponent {
  private readonly auth = inject(AuthService);
  private readonly syllabi = inject(SyllabiService);

  /** From the route. */
  readonly areaPath = input.required<string>();

  protected readonly isAdmin = computed(() => this.auth.user()?.role === 'administrator');

  protected readonly load = (query: TableQuery) => this.syllabi.list(query);
}
