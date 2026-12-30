import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleUser, lucideLogOut } from '@ng-icons/lucide';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { AuthService } from '../core/auth/auth.service';
import { ROLE_LABELS, User } from '../core/models';
import { Avatar } from '../shared/avatar/avatar';
import { initials } from '../shared/avatar/initials';
import { ConfirmService } from '../shared/confirm-dialog/confirm.service';

@Component({
  imports: [Avatar, HlmDropdownMenuImports, NgIcon, RouterLink],
  providers: [provideIcons({ lucideCircleUser, lucideLogOut })],
  selector: 'app-user-menu',
  template: `
    <button
      class="hover:ring-muted cursor-pointer rounded-full hover:ring-4"
      type="button"
      align="end"
      [attr.aria-label]="label()"
      [hlmDropdownMenuTrigger]="menu"
    >
      <app-avatar [name]="user().name" />
    </button>
    <ng-template #menu>
      <!-- Arrow keys skip the details, so they are also the menu's name and read when it opens. -->
      <hlm-dropdown-menu class="w-56" aria-labelledby="user-menu-details">
        <div
          class="text-muted-foreground px-2 py-1.5 text-xs/relaxed wrap-anywhere"
          id="user-menu-details"
        >
          <div class="text-foreground text-sm font-medium">{{ user().name }}</div>
          <div>{{ user().email }}</div>
          <div>{{ roleLabel() }}</div>
        </div>
        <hlm-dropdown-menu-separator />
        <a hlmDropdownMenuItem routerLink="/account">
          <ng-icon name="lucideCircleUser" />
          Account
        </a>
        <button hlmDropdownMenuItem type="button" (triggered)="logOut()">
          <ng-icon name="lucideLogOut" />
          Log out
        </button>
      </hlm-dropdown-menu>
    </ng-template>
  `,
})
export class UserMenu {
  private readonly auth = inject(AuthService);
  private readonly confirm = inject(ConfirmService);
  private readonly router = inject(Router);

  readonly user = input.required<User>();

  protected readonly roleLabel = computed(() => ROLE_LABELS[this.user().role]);
  // Starts with the visible letters, so that people using voice control can say what they see.
  protected readonly label = computed(() => `${initials(this.user().name)} Account menu`.trim());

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
