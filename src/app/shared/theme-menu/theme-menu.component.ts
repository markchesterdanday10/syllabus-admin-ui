import { Component, computed, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMonitor, lucideMoon, lucideSun } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmTooltip } from '@spartan-ng/helm/tooltip';
import { ThemeService } from '../../core/theme/theme.service';
import { THEME_OPTIONS } from './theme-menu.constant';

@Component({
  imports: [HlmButton, HlmDropdownMenuImports, HlmTooltip, NgIcon],
  providers: [provideIcons({ lucideMonitor, lucideMoon, lucideSun })],
  selector: 'app-theme-menu',
  templateUrl: './theme-menu.component.html',
})
export class ThemeMenuComponent {
  protected readonly theme = inject(ThemeService);
  protected readonly options = THEME_OPTIONS;
  protected readonly selected = computed(
    () => THEME_OPTIONS.find(({ value }) => value === this.theme.preference()) ?? THEME_OPTIONS[2],
  );
}
