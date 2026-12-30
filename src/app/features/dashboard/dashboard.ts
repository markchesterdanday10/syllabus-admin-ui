import { Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { DashboardSummary, DEPARTMENT_LABELS, SYLLABUS_STATUS_LABELS } from '../../core/models';
import { formatDate } from '../../shared/format';
import { LoadState } from '../../shared/load-state/load-state';
import { PageHeader } from '../../shared/page-header/page-header';
import { StatusChip } from '../../shared/status-chip/status-chip';
import { ChartCard, ChartRow } from './chart-card/chart-card';
import { DashboardService } from './dashboard.service';

const TOP_SUBJECTS = 10;

@Component({
  imports: [ChartCard, LoadState, PageHeader, RouterLink, StatusChip],
  selector: 'app-dashboard',
  styles: `
    .cards {
      display: grid;
      /* One column, or two where both fit. */
      grid-template-columns: repeat(auto-fit, minmax(min(100%, max(320px, 40%)), 1fr));
      gap: var(--app-space-md);
    }

    .wide {
      grid-column: 1 / -1;
    }

    .recent {
      padding: var(--app-space-md);
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-surface);
    }

    h2 {
      margin: 0 0 var(--app-space-sm);
      font: var(--mat-sys-title-medium);
    }

    p,
    ul {
      margin: 0;
      padding: 0;
    }

    li {
      display: grid;
      justify-items: start;
      gap: 4px;
      padding-block: 12px;
      overflow-wrap: anywhere;
      list-style: none;

      & + & {
        border-block-start: 1px solid var(--mat-sys-outline-variant);
      }
    }

    .details {
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-body-small);
    }

    a {
      border-radius: var(--mat-sys-corner-extra-small);
      color: var(--mat-sys-primary);

      &:focus-visible {
        outline: 2px solid var(--mat-sys-primary);
        outline-offset: 2px;
      }
    }
  `,
  template: `
    <app-page-header heading="Dashboard" />
    <app-load-state
      [loading]="summary.isLoading()"
      [error]="summary.error()"
      (retry)="summary.reload()"
    />
    @if (loaded(); as loaded) {
      <div class="cards">
        <app-chart-card
          heading="Syllabi by status"
          category="Status"
          measure="Syllabi"
          listPath="/syllabi"
          [rows]="loaded.statuses"
        />
        <section class="recent">
          <h2>Recently updated syllabi</h2>
          <ul>
            @for (syllabus of loaded.recentSyllabi; track syllabus.id) {
              <li>
                <a [routerLink]="['/syllabi', syllabus.id]">{{ syllabus.title }}</a>
                <span class="details">
                  {{ syllabus.author.name }}, {{ formatDate(syllabus.updatedAt) }}
                </span>
                <app-status-chip [status]="syllabus.status" />
              </li>
            } @empty {
              <li>No syllabi yet.</li>
            }
          </ul>
        </section>
        <app-chart-card
          heading="People by department"
          category="Department"
          measure="People"
          [listPath]="isAdmin() ? '/faculty' : undefined"
          [rows]="loaded.departments"
        />
        <app-chart-card
          heading="Syllabi by school year"
          category="School year"
          measure="Syllabi"
          listPath="/syllabi"
          [rows]="loaded.schoolYears"
        />
        <app-chart-card
          class="wide"
          heading="Subjects with the most syllabi"
          category="Subject"
          measure="Syllabi"
          listPath="/syllabi"
          [rows]="loaded.subjects"
        />
      </div>
    }
  `,
})
export class Dashboard {
  private readonly auth = inject(AuthService);
  private readonly dashboard = inject(DashboardService);

  protected readonly formatDate = formatDate;

  /** Only administrators can filter the list of faculty by department. */
  protected readonly isAdmin = computed(() => this.auth.user()?.role === 'administrator');
  protected readonly summary = resource({ loader: () => this.dashboard.getSummary() });
  /** Reading the value of a failed resource throws. */
  protected readonly loaded = computed(() =>
    this.summary.hasValue() ? toRows(this.summary.value()) : undefined,
  );
}

function toRows(summary: DashboardSummary) {
  return {
    recentSyllabi: summary.recentSyllabi,
    statuses: summary.syllabiByStatus.map(({ status, count }): ChartRow => ({
      label: SYLLABUS_STATUS_LABELS[status],
      count,
      filter: { status },
    })),
    departments: summary.usersByDepartment.map(({ department, count }): ChartRow => ({
      label: DEPARTMENT_LABELS[department],
      count,
      filter: { department },
    })),
    schoolYears: summary.syllabiBySchoolYear.map(({ schoolYear, count }): ChartRow => ({
      label: schoolYear.title,
      count,
      filter: { schoolYearId: schoolYear.id },
    })),
    subjects: summary.syllabiBySubject
      .filter(({ count }) => count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, TOP_SUBJECTS)
      .map(({ subject, count }): ChartRow => ({
        label: subject.courseCode,
        count,
        filter: { subjectId: subject.id },
      })),
  };
}
