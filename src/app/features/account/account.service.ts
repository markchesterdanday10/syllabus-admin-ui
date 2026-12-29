import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/auth/auth.service';
import {
  ChangeEmailRequest,
  ChangePasswordRequest,
  DeleteAccountRequest,
  UpdateProfileRequest,
  User,
} from '../../core/models';

/** Changes to the signed-in user's own account. They show in the rest of the app at once. */
@Service()
export class AccountService {
  private readonly auth = inject(AuthService);
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/account`;

  async updateProfile(request: UpdateProfileRequest): Promise<void> {
    this.auth.updateUser(await firstValueFrom(this.http.patch<User>(this.baseUrl, request)));
  }

  async changeEmail(request: ChangeEmailRequest): Promise<void> {
    this.auth.updateUser(
      await firstValueFrom(this.http.put<User>(`${this.baseUrl}/email`, request)),
    );
  }

  async changePassword(request: ChangePasswordRequest): Promise<void> {
    await firstValueFrom(this.http.put<null>(`${this.baseUrl}/password`, request));
  }

  /** Also ends the session. The user's syllabi and comments are kept. */
  async delete(request: DeleteAccountRequest): Promise<void> {
    await firstValueFrom(this.http.delete<null>(this.baseUrl, { body: request }));
    this.auth.clearSession();
  }
}
