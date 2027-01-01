import { Component, computed, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmSeparator } from '@spartan-ng/helm/separator';
import { HlmSidebarService, HlmSidebarTrigger } from '@spartan-ng/helm/sidebar';
import { ThemeMenuComponent } from '../../shared/theme-menu/theme-menu.component';
import { BreadcrumbComponent } from '../breadcrumb/breadcrumb.component';
import { LoadingBarComponent } from '../loading-bar/loading-bar.component';
import { NotificationsMenuComponent } from '../notifications-menu/notifications-menu.component';

@Component({
  imports: [
    BreadcrumbComponent,
    HlmInputGroupImports,
    HlmSeparator,
    HlmSidebarTrigger,
    LoadingBarComponent,
    NgIcon,
    NotificationsMenuComponent,
    ThemeMenuComponent,
  ],
  providers: [provideIcons({ lucideSearch })],
  selector: 'app-header',
  templateUrl: './header.component.html',
})
export class HeaderComponent {
  private readonly sidebar = inject(HlmSidebarService);

  protected readonly expanded = computed(() =>
    this.sidebar.isMobile() ? this.sidebar.openMobile() : this.sidebar.open(),
  );
}
