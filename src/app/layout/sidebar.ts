import { NgOptimizedImage } from '@angular/common';
import { Component, booleanAttribute, computed, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBookOpen,
  lucideCalendarDays,
  lucideCircleUser,
  lucideFileText,
  lucideFolder,
  lucideLayoutDashboard,
  lucideUsers,
  lucideX,
} from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { Role } from '../core/models';
import { navItemsFor } from './nav-items';

@Component({
  host: { class: 'bg-sidebar text-sidebar-foreground block h-full overflow-y-auto' },
  imports: [HlmButton, NgIcon, NgOptimizedImage, RouterLink, RouterLinkActive],
  providers: [
    provideIcons({
      lucideBookOpen,
      lucideCalendarDays,
      lucideCircleUser,
      lucideFileText,
      lucideFolder,
      lucideLayoutDashboard,
      lucideUsers,
      lucideX,
    }),
  ],
  selector: 'app-sidebar',
  template: `
    <nav aria-label="Main">
      <div class="flex min-h-14 items-center gap-2 px-4 text-base font-semibold">
        <img ngSrc="/bulsu-logo.png" width="32" height="32" alt="" />
        CICT
        @if (closable()) {
          <button
            hlmBtn
            variant="ghost"
            size="icon-lg"
            class="ms-auto"
            type="button"
            aria-label="Close menu"
            (click)="closeMenu.emit()"
          >
            <ng-icon name="lucideX" />
          </button>
        }
      </div>
      <ul class="flex flex-col gap-0.5 p-2">
        @for (item of items(); track item.path) {
          <li>
            <!-- Forced colors drop the fill that marks the current page, so they get a border. -->
            <a
              class="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground aria-[current=page]:bg-sidebar-primary aria-[current=page]:text-sidebar-primary-foreground flex min-h-8 items-center gap-2 rounded-md px-2 text-xs/relaxed font-medium pointer-coarse:min-h-11 forced-colors:aria-[current=page]:border-2"
              routerLinkActive="active"
              ariaCurrentWhenActive="page"
              [routerLink]="item.path"
            >
              <ng-icon class="shrink-0 text-base" [name]="item.icon" />
              {{ item.label }}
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
  readonly closable = input(false, { transform: booleanAttribute });
  readonly closeMenu = output();

  protected readonly items = computed(() => navItemsFor(this.userRole()));
}
