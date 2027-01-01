import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Page, SaveSubjectRequest, Subject } from '../../core/models';
import { loadAll } from '../../shared/data-table/load-all';
import { toHttpParams } from '../../shared/data-table/table-params';
import { TableQuery } from '../../shared/interface/table.interface';

@Service()
export class SubjectsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/subjects`;

  list(query: TableQuery): Promise<Page<Subject>> {
    return firstValueFrom(
      this.http.get<Page<Subject>>(this.baseUrl, { params: toHttpParams(query) }),
    );
  }

  /** Every subject, for a select. */
  listAll(): Promise<Subject[]> {
    return loadAll((query) => this.list(query), {
      sort: 'courseCode',
      direction: 'asc',
      filters: {},
    });
  }

  get(id: string): Promise<Subject> {
    return firstValueFrom(this.http.get<Subject>(this.urlOf(id)));
  }

  create(request: SaveSubjectRequest): Promise<Subject> {
    return firstValueFrom(this.http.post<Subject>(this.baseUrl, request));
  }

  update(id: string, request: SaveSubjectRequest): Promise<Subject> {
    return firstValueFrom(this.http.put<Subject>(this.urlOf(id), request));
  }

  async delete(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<null>(this.urlOf(id)));
  }

  // The ID can come from an address the user typed.
  private urlOf(id: string): string {
    return `${this.baseUrl}/${encodeURIComponent(id)}`;
  }
}
