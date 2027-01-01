import { Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { AuthService } from '../../core/auth/auth.service';
import { DashboardSummary, DEPARTMENT_LABELS, SYLLABUS_STATUS_LABELS } from '../../core/models';
import { formatDate } from '../../shared/format';
import { handedOver } from '../../shared/handed-over';
import { ChartRow } from '../../shared/interface/chart.interface';
import { LoadStateComponent } from '../../shared/load-state/load-state.component';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { StatusChipComponent } from '../../shared/status-chip/status-chip.component';
import { ChartCardComponent } from './chart-card/chart-card.component';
import { TOP_SUBJECTS } from './dashboard.constant';
import { DashboardService } from './dashboard.service';

@Component({
  imports: [
    ChartCardComponent,
    HlmCardImports,
    LoadStateComponent,
    PageHeaderComponent,
    RouterLink,
    StatusChipComponent,
  ],
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent {
  private readonly auth = inject(AuthService);
  private readonly dashboard = inject(DashboardService);

  protected readonly formatDate = formatDate;

  /** Only administrators can filter the list of faculty by department. */
  protected readonly isAdmin = computed(() => this.auth.user()?.role === 'administrator');
  protected readonly summary = resource({
    id: handedOver('dashboard'),
    loader: () => this.dashboard.getSummary(),
  });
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
