import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Page, SaveSchoolYearRequest, SchoolYear } from '../../core/models';
import { loadAll } from '../../shared/data-table/load-all';
import { toHttpParams } from '../../shared/data-table/table-params';
import { TableQuery } from '../../shared/interface/table.interface';

@Service()
export class SchoolYearsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/school-years`;

  list(query: TableQuery): Promise<Page<SchoolYear>> {
    return firstValueFrom(
      this.http.get<Page<SchoolYear>>(this.baseUrl, { params: toHttpParams(query) }),
    );
  }

  /** Every school year, for a select. Newest first. */
  listAll(): Promise<SchoolYear[]> {
    return loadAll((query) => this.list(query), {
      sort: 'startDate',
      direction: 'desc',
      filters: {},
    });
  }

  get(id: string): Promise<SchoolYear> {
    return firstValueFrom(this.http.get<SchoolYear>(this.urlOf(id)));
  }

  create(request: SaveSchoolYearRequest): Promise<SchoolYear> {
    return firstValueFrom(this.http.post<SchoolYear>(this.baseUrl, request));
  }

  update(id: string, request: SaveSchoolYearRequest): Promise<SchoolYear> {
    return firstValueFrom(this.http.put<SchoolYear>(this.urlOf(id), request));
  }

  async delete(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<null>(this.urlOf(id)));
  }

  // The ID can come from an address the user typed.
  private urlOf(id: string): string {
    return `${this.baseUrl}/${encodeURIComponent(id)}`;
  }
}
