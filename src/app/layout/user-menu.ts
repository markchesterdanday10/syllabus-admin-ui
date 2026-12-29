import { Component, computed, inject, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';
import { ROLE_LABELS, User } from '../core/models';
import { ConfirmService } from '../shared/confirm-dialog/confirm.service';
import { initials } from './initials';

@Component({
  imports: [MatIconModule, MatMenuModule, RouterLink],
  selector: 'app-user-menu',
  styles: `
    .avatar {
      display: grid;
      place-items: center;
      width: 36px;
      height: 36px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
      font: var(--mat-sys-label-large);
      cursor: pointer;

      &:hover {
        box-shadow: 0 0 0 4px var(--mat-sys-surface-container-highest);
      }

      &:focus-visible {
        outline: 2px solid var(--mat-sys-primary);
        outline-offset: 2px;
      }
    }

    .details {
      padding: var(--app-space-sm) var(--app-space-md) var(--app-space-md);
      border-block-end: 1px solid var(--mat-sys-outline-variant);
      margin-block-end: var(--app-space-sm);
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-body-small);
      overflow-wrap: anywhere;
    }

    .name {
      color: var(--mat-sys-on-surface);
      font: var(--mat-sys-title-small);
    }
  `,
  template: `
    <button class="avatar" type="button" [attr.aria-label]="label()" [matMenuTriggerFor]="menu">
      @if (initials(); as letters) {
        {{ letters }}
      } @else {
        <mat-icon>person</mat-icon>
      }
    </button>
    <!-- Arrow keys skip the details, so they are also the menu's name and read when it opens. -->
    <mat-menu #menu="matMenu" xPosition="before" aria-labelledby="user-menu-details">
      <div class="details" id="user-menu-details">
        <div class="name">{{ user().name }}</div>
        <div>{{ user().email }}</div>
        <div>{{ roleLabel() }}</div>
      </div>
      <a mat-menu-item routerLink="/account">
        <mat-icon>account_circle</mat-icon>
        <span>Account</span>
      </a>
      <button mat-menu-item type="button" (click)="logOut()">
        <mat-icon>logout</mat-icon>
        <span>Log out</span>
      </button>
    </mat-menu>
  `,
})
export class UserMenu {
  private readonly auth = inject(AuthService);
  private readonly confirm = inject(ConfirmService);
  private readonly router = inject(Router);

  readonly user = input.required<User>();

  protected readonly initials = computed(() => initials(this.user().name));
  protected readonly roleLabel = computed(() => ROLE_LABELS[this.user().role]);
  // Starts with the visible letters, so that people using voice control can say what they see.
  protected readonly label = computed(() => `${this.initials()} Account menu`.trim());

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
