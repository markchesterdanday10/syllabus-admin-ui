import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CreateCommentRequest,
  Page,
  SaveSyllabusRequest,
  SetSyllabusStatusRequest,
  Syllabus,
  SyllabusComment,
  SyllabusStatus,
  SyllabusVersion,
} from '../../core/models';
import { toHttpParams } from '../../shared/data-table/table-params';
import { TableQuery } from '../../shared/interface/table.interface';

@Service()
export class SyllabiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/syllabi`;

  /** Faculty only ever get their own. For anyone else, set the `authorId` filter to get those. */
  list(query: TableQuery): Promise<Page<Syllabus>> {
    return firstValueFrom(
      this.http.get<Page<Syllabus>>(this.baseUrl, { params: toHttpParams(query) }),
    );
  }

  get(id: string): Promise<Syllabus> {
    return firstValueFrom(this.http.get<Syllabus>(this.urlOf(id)));
  }

  create(request: SaveSyllabusRequest): Promise<Syllabus> {
    return firstValueFrom(this.http.post<Syllabus>(this.baseUrl, request));
  }

  /** Keeps the previous state as a past version and sends the syllabus back for review. */
  update(id: string, request: SaveSyllabusRequest): Promise<Syllabus> {
    return firstValueFrom(this.http.put<Syllabus>(this.urlOf(id), request));
  }

  async delete(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<null>(this.urlOf(id)));
  }

  setStatus(id: string, status: SyllabusStatus): Promise<Syllabus> {
    const request: SetSyllabusStatusRequest = { status };
    return firstValueFrom(this.http.put<Syllabus>(`${this.urlOf(id)}/status`, request));
  }

  /** Newest first. */
  listVersions(id: string): Promise<SyllabusVersion[]> {
    return firstValueFrom(this.http.get<SyllabusVersion[]>(`${this.urlOf(id)}/versions`));
  }

  /** Newest first. */
  listComments(id: string): Promise<SyllabusComment[]> {
    return firstValueFrom(this.http.get<SyllabusComment[]>(`${this.urlOf(id)}/comments`));
  }

  addComment(id: string, request: CreateCommentRequest): Promise<SyllabusComment> {
    return firstValueFrom(this.http.post<SyllabusComment>(`${this.urlOf(id)}/comments`, request));
  }

  // The ID can come from an address the user typed.
  private urlOf(id: string): string {
    return `${this.baseUrl}/${encodeURIComponent(id)}`;
  }
}
