import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ThemePreference, ThemeService } from '../../core/theme/theme.service';

interface ThemeOption {
  value: ThemePreference;
  label: string;
  icon: string;
}

const THEME_OPTIONS: ThemeOption[] = [
  { value: 'light', label: 'Light', icon: 'light_mode' },
  { value: 'dark', label: 'Dark', icon: 'dark_mode' },
  { value: 'system', label: 'System', icon: 'computer' },
];

@Component({
  imports: [MatButtonModule, MatIconModule, MatMenuModule, MatTooltipModule],
  selector: 'app-theme-menu',
  template: `
    <button
      matIconButton
      type="button"
      matTooltip="Theme"
      [attr.aria-label]="'Theme: ' + selected().label"
      [matMenuTriggerFor]="menu"
    >
      <mat-icon>{{ selected().icon }}</mat-icon>
    </button>
    <mat-menu #menu="matMenu">
      @for (option of options; track option.value) {
        <button
          mat-menu-item
          role="menuitemradio"
          [attr.aria-checked]="option.value === selected().value"
          (click)="theme.setPreference(option.value)"
        >
          <mat-icon>{{ option.icon }}</mat-icon>
          <span>{{ option.label }}</span>
        </button>
      }
    </mat-menu>
  `,
})
export class ThemeMenu {
  protected readonly theme = inject(ThemeService);
  protected readonly options = THEME_OPTIONS;
  protected readonly selected = computed(
    () => THEME_OPTIONS.find(({ value }) => value === this.theme.preference()) ?? THEME_OPTIONS[2],
  );
}
