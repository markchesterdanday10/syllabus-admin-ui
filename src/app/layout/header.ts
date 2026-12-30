import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { User } from '../core/models';
import { ThemeMenu } from '../shared/theme-menu/theme-menu';
import { LoadingBar } from './loading-bar';
import { NotificationsMenu } from './notifications-menu';
import { UserMenu } from './user-menu';

@Component({
  imports: [LoadingBar, MatButtonModule, MatIconModule, NotificationsMenu, ThemeMenu, UserMenu],
  selector: 'app-header',
  styles: `
    header {
      position: relative;
      display: flex;
      align-items: center;
      gap: var(--app-space-sm);
      min-height: 56px;
      padding-inline: var(--app-space-md);
      border-block-end: 1px solid var(--mat-sys-outline-variant);
      background: var(--mat-sys-surface);
    }

    app-theme-menu {
      margin-inline-start: auto;
    }
  `,
  template: `
    <header>
      @if (showMenuButton()) {
        <button matIconButton type="button" aria-label="Open menu" (click)="openMenu.emit()">
          <mat-icon>menu</mat-icon>
        </button>
      }
      <app-theme-menu />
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
