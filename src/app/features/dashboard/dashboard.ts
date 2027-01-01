import { Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { AuthService } from '../../core/auth/auth.service';
import { DashboardSummary, DEPARTMENT_LABELS, SYLLABUS_STATUS_LABELS } from '../../core/models';
import { formatDate } from '../../shared/format';
import { ChartRow } from '../../shared/interface/chart.interface';
import { LoadState } from '../../shared/load-state/load-state';
import { PageHeader } from '../../shared/page-header/page-header';
import { StatusChip } from '../../shared/status-chip/status-chip';
import { ChartCard } from './chart-card/chart-card';
import { DashboardService } from './dashboard.service';

const TOP_SUBJECTS = 10;

@Component({
  imports: [ChartCard, HlmCardImports, LoadState, PageHeader, RouterLink, StatusChip],
  selector: 'app-dashboard',
  template: `
    <app-page-header heading="Dashboard" />
    <app-load-state
      [loading]="summary.isLoading()"
      [error]="summary.error()"
      (retry)="summary.reload()"
    />
    @if (loaded(); as loaded) {
      <!-- One column, or two where both fit. -->
      <div
        class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(--spacing(80),40%)),1fr))] gap-4"
      >
        <app-chart-card
          heading="Syllabi by status"
          category="Status"
          measure="Syllabi"
          listPath="/syllabi"
          [rows]="loaded.statuses"
        />
        <section hlmCard>
          <div hlmCardHeader>
            <h2 hlmCardTitle>Recently updated syllabi</h2>
          </div>
          <div hlmCardContent>
            <!-- Safari drops the list role when there are no markers. -->
            <ul class="divide-y" role="list">
              @for (syllabus of loaded.recentSyllabi; track syllabus.id) {
                <li class="grid justify-items-start gap-1 py-3 wrap-anywhere first:pt-0 last:pb-0">
                  <a [routerLink]="['/syllabi', syllabus.id]">{{ syllabus.title }}</a>
                  <span class="text-muted-foreground">
                    {{ syllabus.author.name }}, {{ formatDate(syllabus.updatedAt) }}
                  </span>
                  <app-status-chip [status]="syllabus.status" />
                </li>
              } @empty {
                <li>No syllabi yet.</li>
              }
            </ul>
          </div>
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
          class="col-span-full"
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
