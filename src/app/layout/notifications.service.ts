import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { AppNotification } from '../core/models';

/** The signed-in user's own notifications. */
@Service()
export class NotificationsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/notifications`;

  /** Newest first. */
  list(): Promise<AppNotification[]> {
    return firstValueFrom(this.http.get<AppNotification[]>(this.baseUrl));
  }

  async markRead(id: string): Promise<void> {
    const url = `${this.baseUrl}/${encodeURIComponent(id)}/read`;
    await firstValueFrom(this.http.post<null>(url, {}));
  }

  async markAllRead(): Promise<void> {
    await firstValueFrom(this.http.post<null>(`${this.baseUrl}/read-all`, {}));
  }
}
