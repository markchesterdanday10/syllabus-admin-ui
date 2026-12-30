import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DashboardSummary } from '../../core/models';

@Service()
export class DashboardService {
  private readonly http = inject(HttpClient);

  /** Totals for all departments, whoever asks. */
  getSummary(): Promise<DashboardSummary> {
    return firstValueFrom(this.http.get<DashboardSummary>(`${environment.apiUrl}/dashboard`));
  }
}
