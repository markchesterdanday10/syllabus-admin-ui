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
  host: { class: 'block max-w-160' },
  imports: [Avatar, DeleteAccount, EmailForm, PageHeader, PasswordForm, ProfileForm],
  selector: 'app-account',
  templateUrl: './account.html',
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
