import { Component, computed, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmSeparator } from '@spartan-ng/helm/separator';
import { HlmSidebarService, HlmSidebarTrigger } from '@spartan-ng/helm/sidebar';
import { ThemeMenu } from '../shared/theme-menu/theme-menu';
import { Breadcrumb } from './breadcrumb/breadcrumb';
import { LoadingBar } from './loading-bar';
import { NotificationsMenu } from './notifications-menu';

@Component({
  imports: [
    Breadcrumb,
    HlmInputGroupImports,
    HlmSeparator,
    HlmSidebarTrigger,
    LoadingBar,
    NgIcon,
    NotificationsMenu,
    ThemeMenu,
  ],
  providers: [provideIcons({ lucideSearch })],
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
      <hlm-separator orientation="vertical" class="me-2" />
      <app-breadcrumb class="min-w-0 flex-1" />
      <!-- Does nothing yet. It is here for the design, until there is a search across the app. -->
      <div hlmInputGroup class="max-sm:hidden sm:w-58">
        <input
          hlmInputGroupInput
          class="md:text-sm"
          type="search"
          autocomplete="off"
          aria-label="Search the app"
          placeholder="Type to search..."
        />
        <div hlmInputGroupAddon><ng-icon name="lucideSearch" /></div>
      </div>
      <app-theme-menu />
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
