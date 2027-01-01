import { Component, computed, inject, linkedSignal } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { ROLE_LABELS, User } from '../../core/models';
import { AvatarComponent } from '../../shared/avatar/avatar.component';
import { formatDate } from '../../shared/format';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { DeleteAccountComponent } from './delete-account/delete-account.component';
import { EmailFormComponent } from './email-form/email-form.component';
import { PasswordFormComponent } from './password-form/password-form.component';
import { ProfileFormComponent } from './profile-form/profile-form.component';

/** The signed-in user's own account. */
@Component({
  host: { class: 'block max-w-160' },
  imports: [
    AvatarComponent,
    DeleteAccountComponent,
    EmailFormComponent,
    PageHeaderComponent,
    PasswordFormComponent,
    ProfileFormComponent,
  ],
  selector: 'app-account',
  templateUrl: './account.component.html',
})
export class AccountComponent {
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
