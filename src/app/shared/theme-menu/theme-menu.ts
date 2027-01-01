import { Component, computed, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMonitor, lucideMoon, lucideSun } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmTooltip } from '@spartan-ng/helm/tooltip';
import { ThemeService } from '../../core/theme/theme.service';
import { ThemePreference } from '../type/theme-preference.type';

interface ThemeOption {
  value: ThemePreference;
  label: string;
  icon: string;
}

const THEME_OPTIONS: ThemeOption[] = [
  { value: 'light', label: 'Light', icon: 'lucideSun' },
  { value: 'dark', label: 'Dark', icon: 'lucideMoon' },
  { value: 'system', label: 'System', icon: 'lucideMonitor' },
];

@Component({
  imports: [HlmButton, HlmDropdownMenuImports, HlmTooltip, NgIcon],
  providers: [provideIcons({ lucideMonitor, lucideMoon, lucideSun })],
  selector: 'app-theme-menu',
  template: `
    <button
      hlmBtn
      variant="ghost"
      size="icon-lg"
      type="button"
      hlmTooltip="Theme"
      align="end"
      [attr.aria-label]="'Theme: ' + selected().label"
      [hlmDropdownMenuTrigger]="menu"
    >
      <ng-icon [name]="selected().icon" />
    </button>
    <ng-template #menu>
      <hlm-dropdown-menu aria-label="Theme">
        @for (option of options; track option.value) {
          <button
            hlmDropdownMenuRadio
            type="button"
            [checked]="option.value === selected().value"
            [keepOpen]="false"
            (triggered)="theme.setPreference(option.value)"
          >
            <ng-icon [name]="option.icon" />
            {{ option.label }}
            <hlm-dropdown-menu-radio-indicator />
          </button>
        }
      </hlm-dropdown-menu>
    </ng-template>
  `,
})
export class ThemeMenu {
  protected readonly theme = inject(ThemeService);
  protected readonly options = THEME_OPTIONS;
  protected readonly selected = computed(
    () => THEME_OPTIONS.find(({ value }) => value === this.theme.preference()) ?? THEME_OPTIONS[2],
  );
}
