import { Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { initials } from './initials';

/** Stands in for a person's picture. Hidden from screen readers, so put the name next to it. */
@Component({
  host: { 'aria-hidden': 'true' },
  imports: [MatIconModule],
  selector: 'app-avatar',
  styles: `
    :host {
      display: grid;
      flex: none;
      place-items: center;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
      font: var(--mat-sys-label-large);
    }
  `,
  template: `
    @if (letters(); as letters) {
      {{ letters }}
    } @else {
      <mat-icon>person</mat-icon>
    }
  `,
})
export class Avatar {
  readonly name = input.required<string>();

  protected readonly letters = computed(() => initials(this.name()));
}
