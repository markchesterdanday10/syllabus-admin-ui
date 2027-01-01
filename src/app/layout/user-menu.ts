import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronsUpDown, lucideCircleUser, lucideLogOut } from '@ng-icons/lucide';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmSidebarMenuButton, HlmSidebarService } from '@spartan-ng/helm/sidebar';
import { AuthService } from '../core/auth/auth.service';
import { ROLE_LABELS, User } from '../core/models';
import { Avatar } from '../shared/avatar/avatar';
import { ConfirmService } from '../shared/confirm-dialog/confirm.service';

/** The signed-in user, at the bottom of the sidebar. */
@Component({
  imports: [Avatar, HlmDropdownMenuImports, HlmSidebarMenuButton, NgIcon, RouterLink],
  providers: [provideIcons({ lucideChevronsUpDown, lucideCircleUser, lucideLogOut })],
  selector: 'app-user-menu',
  template: `
    <button
      hlmSidebarMenuButton
      size="lg"
      type="button"
      align="end"
      [side]="sidebar.isMobile() ? 'top' : 'right'"
      [hlmDropdownMenuTrigger]="menu"
    >
      <app-avatar [name]="user().name" />
      <span class="grid flex-1 leading-tight">
        <span class="truncate text-sm font-medium">{{ user().name }}</span>
        <span class="truncate">{{ user().email }}</span>
      </span>
      <span class="sr-only">Account menu</span>
      <ng-icon name="lucideChevronsUpDown" />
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
