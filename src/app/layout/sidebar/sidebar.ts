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
import { User } from '../../core/models';
import { navGroupsFor } from '../nav-items';
import { UserMenu } from '../user-menu/user-menu';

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
  templateUrl: './sidebar.html',
})
export class Sidebar {
  protected readonly sidebar = inject(HlmSidebarService);

  readonly user = input.required<User>();
  /** On a narrow screen: it has slid away, and the focus is back where it was. */
  readonly closed = output();

  protected readonly groups = computed(() => navGroupsFor(this.user().role));
}
