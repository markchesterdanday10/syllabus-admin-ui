import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Role } from '../core/models';
import { navItemsFor } from './nav-items';

@Component({
  imports: [MatButtonModule, MatIconModule, NgOptimizedImage, RouterLink, RouterLinkActive],
  selector: 'app-sidebar',
  styles: `
    nav {
      padding: var(--app-space-md);
    }

    .brand {
      display: flex;
      align-items: center;
      gap: var(--app-space-sm);
      margin-block-end: var(--app-space-lg);
      color: var(--mat-sys-on-surface);
      font: var(--mat-sys-title-large);
      font-weight: 600;
    }

    .close {
      margin-inline-start: auto;
    }

    ul {
      display: grid;
      gap: 4px;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    a {
      display: flex;
      align-items: center;
      gap: var(--app-space-md);
      min-height: 44px;
      padding: var(--app-space-sm) var(--app-space-md);
      border-radius: var(--mat-sys-corner-medium);
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-label-large);
      text-decoration: none;

      &:hover {
        background: var(--mat-sys-surface-container-highest);
      }

      &:focus-visible {
        outline: 2px solid var(--mat-sys-primary);
        outline-offset: 2px;
      }

      &.active {
        background: var(--mat-sys-primary);
        color: var(--mat-sys-on-primary);
      }
    }

    mat-icon {
      flex-shrink: 0;
    }

    /* Forced colors drop the fill that marks the active link. */
    @media (forced-colors: active) {
      a.active {
        border: 2px solid;
      }
    }
  `,
  template: `
    <nav aria-label="Main">
      <div class="brand">
        <img ngSrc="/bulsu-logo.png" width="40" height="40" alt="" />
        <span>CICT</span>
        @if (closable()) {
          <button
            matIconButton
            class="close"
            type="button"
            aria-label="Close menu"
            (click)="closeMenu.emit()"
          >
            <mat-icon>close</mat-icon>
          </button>
        }
      </div>
      <ul>
        @for (item of items(); track item.path) {
          <li>
            <a [routerLink]="item.path" routerLinkActive="active" ariaCurrentWhenActive="page">
              <mat-icon>{{ item.icon }}</mat-icon>
              <span>{{ item.label }}</span>
            </a>
          </li>
        }
      </ul>
    </nav>
  `,
})
export class Sidebar {
  readonly userRole = input.required<Role>();
  /** Shows a close button, for when the sidebar covers the page. */
  readonly closable = input(false);
  readonly closeMenu = output();

  protected readonly items = computed(() => navItemsFor(this.userRole()));
}
