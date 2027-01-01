import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronsUpDown, lucideCircleUser, lucideLogOut } from '@ng-icons/lucide';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmSidebarMenuButton, HlmSidebarService } from '@spartan-ng/helm/sidebar';
import { AuthService } from '../../core/auth/auth.service';
import { ROLE_LABELS, User } from '../../core/models';
import { AvatarComponent } from '../../shared/avatar/avatar.component';
import { ConfirmService } from '../../shared/confirm-dialog/confirm.service';

/** The signed-in user, at the bottom of the sidebar. */
@Component({
  imports: [AvatarComponent, HlmDropdownMenuImports, HlmSidebarMenuButton, NgIcon, RouterLink],
  providers: [provideIcons({ lucideChevronsUpDown, lucideCircleUser, lucideLogOut })],
  selector: 'app-user-menu',
  templateUrl: './user-menu.component.html',
})
export class UserMenuComponent {
  private readonly auth = inject(AuthService);
  private readonly confirm = inject(ConfirmService);
  private readonly router = inject(Router);

  protected readonly sidebar = inject(HlmSidebarService);

  readonly user = input.required<User>();

  protected readonly roleLabel = computed(() => ROLE_LABELS[this.user().role]);

  protected async logOut(): Promise<void> {
    const loggedOut = await this.confirm.open({
      title: 'Log out?',
      message: 'You will need to log in again to continue.',
      confirmLabel: 'Log out',
      action: () => this.auth.logout(),
    });
    if (loggedOut) {
      await this.router.navigateByUrl('/login');
    }
  }
}
