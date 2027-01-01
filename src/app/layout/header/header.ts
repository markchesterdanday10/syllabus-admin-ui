import { Component, computed, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmSeparator } from '@spartan-ng/helm/separator';
import { HlmSidebarService, HlmSidebarTrigger } from '@spartan-ng/helm/sidebar';
import { ThemeMenu } from '../../shared/theme-menu/theme-menu';
import { Breadcrumb } from '../breadcrumb/breadcrumb';
import { LoadingBar } from '../loading-bar/loading-bar';
import { NotificationsMenu } from '../notifications-menu/notifications-menu';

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
  templateUrl: './header.html',
})
export class Header {
  private readonly sidebar = inject(HlmSidebarService);

  protected readonly expanded = computed(() =>
    this.sidebar.isMobile() ? this.sidebar.openMobile() : this.sidebar.open(),
  );
}
