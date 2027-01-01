import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/auth/auth.service';
import { Page, Syllabus, UpdateUserRequest, User } from '../../core/models';
import { toHttpParams } from '../../shared/data-table/table-params';
import { TableQuery } from '../../shared/interface/table.interface';

/** Everyone with an account, whatever their role. */
@Service()
export class FacultyService {
  private readonly auth = inject(AuthService);
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/users`;

  /** Area chairs only get the people of their own department. */
  list(query: TableQuery): Promise<Page<User>> {
    return firstValueFrom(this.http.get<Page<User>>(this.baseUrl, { params: toHttpParams(query) }));
  }

  get(id: string): Promise<User> {
    return firstValueFrom(this.http.get<User>(this.urlOf(id)));
  }

  async update(id: string, request: UpdateUserRequest): Promise<User> {
    const user = await firstValueFrom(this.http.patch<User>(this.urlOf(id), request));
    // Administrators can edit themselves here too.
    this.auth.updateUser(user);
    return user;
  }

  listSyllabi(id: string, query: TableQuery): Promise<Page<Syllabus>> {
    return firstValueFrom(
      this.http.get<Page<Syllabus>>(`${this.urlOf(id)}/syllabi`, { params: toHttpParams(query) }),
    );
  }

  // The ID can come from an address the user typed.
  private urlOf(id: string): string {
    return `${this.baseUrl}/${encodeURIComponent(id)}`;
  }
}
