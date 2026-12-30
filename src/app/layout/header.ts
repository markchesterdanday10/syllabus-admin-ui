import { Component, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMenu } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { User } from '../core/models';
import { ThemeMenu } from '../shared/theme-menu/theme-menu';
import { LoadingBar } from './loading-bar';
import { NotificationsMenu } from './notifications-menu';
import { UserMenu } from './user-menu';

@Component({
  imports: [HlmButton, LoadingBar, NgIcon, NotificationsMenu, ThemeMenu, UserMenu],
  providers: [provideIcons({ lucideMenu })],
  selector: 'app-header',
  template: `
    <header class="relative flex min-h-14 items-center gap-2 border-b px-4">
      @if (showMenuButton()) {
        <button
          hlmBtn
          variant="ghost"
          size="icon-lg"
          type="button"
          aria-label="Open menu"
          (click)="openMenu.emit()"
        >
          <ng-icon name="lucideMenu" />
        </button>
      }
      <app-theme-menu class="ms-auto" />
      <app-notifications-menu />
      <app-user-menu [user]="user()" />
      <app-loading-bar />
    </header>
  `,
})
export class Header {
  readonly user = input.required<User>();
  readonly showMenuButton = input(false);
  readonly openMenu = output();
}
