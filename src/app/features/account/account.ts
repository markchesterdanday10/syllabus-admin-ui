import { Component, computed, inject, linkedSignal } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { ROLE_LABELS, User } from '../../core/models';
import { Avatar } from '../../shared/avatar/avatar';
import { formatDate } from '../../shared/format';
import { PageHeader } from '../../shared/page-header/page-header';
import { DeleteAccount } from './delete-account/delete-account';
import { EmailForm } from './email-form/email-form';
import { PasswordForm } from './password-form/password-form';
import { ProfileForm } from './profile-form/profile-form';

/** The signed-in user's own account. */
@Component({
  imports: [Avatar, DeleteAccount, EmailForm, PageHeader, PasswordForm, ProfileForm],
  selector: 'app-account',
  styles: `
    :host {
      display: block;
      max-width: 640px;
    }

    .person {
      display: flex;
      align-items: center;
      gap: var(--app-space-md);
      margin-block-end: var(--app-space-lg);
    }

    .text {
      min-width: 0;
      overflow-wrap: anywhere;
    }

    p {
      margin: 0;
      color: var(--mat-sys-on-surface-variant);
    }

    .name {
      color: var(--mat-sys-on-surface);
      font: var(--mat-sys-title-medium);
    }
  `,
  template: `
    <app-page-header heading="Account" />
    @if (user(); as user) {
      <div class="person">
        <app-avatar [name]="user.name" />
        <div class="text">
          <p class="name">{{ user.name }}</p>
          <p>{{ roleLabel() }}</p>
          <p>
            Joined <time [attr.datetime]="user.createdAt">{{ formatDate(user.createdAt) }}</time>
          </p>
        </div>
      </div>
      <app-profile-form [user]="user" />
      <app-email-form [currentEmail]="user.email" />
      <app-password-form [email]="user.email" />
      <app-delete-account [email]="user.email" />
    }
  `,
})
export class Account {
  private readonly auth = inject(AuthService);

  protected readonly formatDate = formatDate;
  /** Keeps the last user when the session ends, so the page stays until the login page opens. */
  protected readonly user = linkedSignal<User | null, User | null>({
    source: this.auth.user,
    computation: (user, previous) => user ?? previous?.value ?? null,
  });
  protected readonly roleLabel = computed(() => {
    const user = this.user();
    return user ? ROLE_LABELS[user.role] : '';
  });
}
