import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject, input, output } from '@angular/core';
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
import { HlmSidebarImports, HlmSidebarService } from '@spartan-ng/helm/sidebar';
import { User } from '../core/models';
import { navGroupsFor } from './nav-items';
import { UserMenu } from './user-menu/user-menu';

/** Beside the page on a wide screen, below the header. On a narrow screen it covers the page. */
@Component({
  imports: [
    HlmButton,
    HlmSidebarImports,
    NgIcon,
    NgOptimizedImage,
    RouterLink,
    RouterLinkActive,
    UserMenu,
  ],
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
    <hlm-sidebar
      sidebarContainerClass="top-(--header-height) h-[calc(100dvh-var(--header-height))]"
      srOnlySheetDescription="Links to the pages of this app, and your account."
      (mobileClosed)="closed.emit()"
    >
      <!-- A landmark, because the name of the app and the user are not part of the navigation. -->
      <aside class="flex min-h-0 flex-1 flex-col" aria-label="Sidebar">
        <hlm-sidebar-header class="flex-row items-center">
          <a hlmSidebarMenuButton size="lg" routerLink="/">
            <img class="size-8" ngSrc="/bulsu-logo.png" width="32" height="32" alt="" />
            <span class="grid flex-1 leading-tight">
              <span class="truncate text-sm font-medium">CICT</span>
              <span class="truncate">Syllabus Admin</span>
            </span>
          </a>
          @if (sidebar.isMobile()) {
            <button
              hlmBtn
              variant="ghost"
              size="icon-lg"
              type="button"
              aria-label="Close sidebar"
              (click)="sidebar.setOpenMobile(false)"
            >
              <ng-icon name="lucideX" />
            </button>
          }
        </hlm-sidebar-header>

        <hlm-sidebar-content>
          <nav aria-label="Main">
            @for (group of groups(); track group.label) {
              <hlm-sidebar-group>
                <div hlmSidebarGroupLabel [id]="'nav-' + group.label">{{ group.label }}</div>
                <ul hlmSidebarMenu [attr.aria-labelledby]="'nav-' + group.label">
                  @for (item of group.items; track item.path) {
                    <li hlmSidebarMenuItem>
                      <!-- Blue, because spartan's grey for the current page hardly shows. Forced colors
                         drop the fill, so they get a border. -->
                      <a
                        hlmSidebarMenuButton
                        class="text-sm aria-[current=page]:bg-sidebar-primary aria-[current=page]:text-sidebar-primary-foreground aria-[current=page]:font-medium pointer-coarse:min-h-11 forced-colors:aria-[current=page]:border-2"
                        routerLinkActive="active"
                        ariaCurrentWhenActive="page"
                        [routerLink]="item.path"
                      >
                        <ng-icon [name]="item.icon" />
                        <span>{{ item.label }}</span>
                      </a>
                    </li>
                  }
                </ul>
              </hlm-sidebar-group>
            }
          </nav>
        </hlm-sidebar-content>

        <hlm-sidebar-footer>
          <app-user-menu [user]="user()" />
        </hlm-sidebar-footer>
      </aside>
    </hlm-sidebar>
  `,
})
export class Sidebar {
  protected readonly sidebar = inject(HlmSidebarService);

  readonly user = input.required<User>();
  /** On a narrow screen: it has slid away, and the focus is back where it was. */
  readonly closed = output();

  protected readonly groups = computed(() => navGroupsFor(this.user().role));
}
