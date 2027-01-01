import { Component, computed, inject } from '@angular/core';
import { HlmSeparator } from '@spartan-ng/helm/separator';
import { HlmSidebarService, HlmSidebarTrigger } from '@spartan-ng/helm/sidebar';
import { ThemeMenu } from '../shared/theme-menu/theme-menu';
import { Breadcrumb } from './breadcrumb';
import { LoadingBar } from './loading-bar';
import { NotificationsMenu } from './notifications-menu';

@Component({
  imports: [Breadcrumb, HlmSeparator, HlmSidebarTrigger, LoadingBar, NotificationsMenu, ThemeMenu],
  selector: 'app-header',
  template: `
    <header class="relative flex h-(--header-height) items-center gap-2 border-b px-4">
      <!-- Spartan fills an expanded button, which here would be most of the time. -->
      <button
        hlmSidebarTrigger
        size="icon-lg"
        class="not-hover:aria-expanded:bg-transparent"
        type="button"
        aria-label="Toggle sidebar"
        [attr.aria-expanded]="expanded()"
      ></button>
      <hlm-separator orientation="vertical" class="me-2 max-sm:hidden" />
      <app-breadcrumb class="min-w-0 max-sm:hidden" />
      <app-theme-menu class="ms-auto" />
      <app-notifications-menu />
      <app-loading-bar />
    </header>
  `,
})
export class Header {
  private readonly sidebar = inject(HlmSidebarService);

  protected readonly expanded = computed(() =>
    this.sidebar.isMobile() ? this.sidebar.openMobile() : this.sidebar.open(),
  );
}
