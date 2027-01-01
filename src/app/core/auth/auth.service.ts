import { HttpClient } from '@angular/common/http';
import { REQUEST, Service, TransferState, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SESSION_COOKIE } from '../../shared/constant/session.constant';
import { toApiError } from '../http/api-error';
import { readCookie } from '../http/cookies';
import {
  ForgotPasswordRequest,
  LoginRequest,
  ResetPasswordRequest,
  Session,
  SignupRequest,
  User,
} from '../models';
import { NotifyService } from '../notify/notify.service';
import { SESSION_STATE } from './auth.service.constant';

/** Who is signed in. The session itself is an httpOnly cookie that scripts cannot read. */
@Service()
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly notify = inject(NotifyService);
  /** The visitor's request while the server renders a page. Null in the browser. */
  private readonly request = inject(REQUEST);
  private readonly transferState = inject(TransferState);
  private readonly baseUrl = `${environment.apiUrl}/auth`;
  private readonly userState = signal<User | null>(null);
  private sessionLoad: Promise<void> | null = null;

  readonly user = this.userState.asReadonly();

  /** Asks the server for the current session, once. The route guards wait for this. */
  loadSession(): Promise<void> {
    this.sessionLoad ??= this.fetchSession();
    return this.sessionLoad;
  }

  async login(request: LoginRequest): Promise<User> {
    return this.startSession(await this.post<Session>('login', request));
  }

  async signup(request: SignupRequest): Promise<User> {
    return this.startSession(await this.post<Session>('signup', request));
  }

  async logout(): Promise<void> {
    try {
      await this.post<null>('logout', {});
    } catch (error) {
      // Already signed out on the server is the result we wanted. Otherwise the cookie is still
      // valid, so do not pretend the user is logged out.
      if (toApiError(error).code !== 'unauthenticated') {
        throw error;
      }
    }
    this.clearSession();
  }

  async forgotPassword(request: ForgotPasswordRequest): Promise<void> {
    await this.post<null>('forgot-password', request);
  }

  async resetPassword(request: ResetPasswordRequest): Promise<void> {
    await this.post<null>('reset-password', request);
  }

  /** Shows changes to the signed-in user. Ignores anyone else, so callers need not check. */
  updateUser(user: User): void {
    this.userState.update((current) => (current?.id === user.id ? user : current));
  }

  /** Forgets the user in the browser only. */
  clearSession(): void {
    this.userState.set(null);
  }

  private startSession({ user }: Session): User {
    this.userState.set(user);
    return user;
  }

  private async fetchSession(): Promise<void> {
    if (this.transferState.hasKey(SESSION_STATE)) {
      this.userState.set(this.transferState.get(SESSION_STATE, null));
      // Nobody should find the user here after they log out.
      this.transferState.remove(SESSION_STATE);
      return;
    }
    // Only the server can see that there is no session without asking the API.
    if (this.request && !readCookie(this.request.headers.get('cookie'), SESSION_COOKIE)) {
      this.handOver(null);
      return;
    }
    try {
      const session = await firstValueFrom(this.http.get<Session>(`${this.baseUrl}/session`));
      this.handOver(this.startSession(session));
    } catch (error) {
      if (toApiError(error).code === 'unauthenticated') {
        this.handOver(null);
      } else {
        this.notify.apiError(error);
        // Not an answer about the session, so ask again on the next navigation.
        this.sessionLoad = null;
      }
    }
  }

  /** Saves the browser from asking again. */
  private handOver(user: User | null): void {
    if (this.request) {
      this.transferState.set(SESSION_STATE, user);
    }
  }

  private post<T>(path: string, body: object): Promise<T> {
    return firstValueFrom(this.http.post<T>(`${this.baseUrl}/${path}`, body));
  }
}
