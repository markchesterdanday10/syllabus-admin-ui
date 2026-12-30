import { Component, computed, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideUser } from '@ng-icons/lucide';
import { initials } from './initials';

/** Stands in for a person's picture. Hidden from screen readers, so put the name next to it. */
@Component({
  host: {
    'aria-hidden': 'true',
    class:
      'grid size-8 flex-none place-items-center rounded-full bg-primary/10 text-xs font-medium text-primary dark:bg-primary/20',
  },
  imports: [NgIcon],
  providers: [provideIcons({ lucideUser })],
  selector: 'app-avatar',
  template: `
    @if (letters(); as letters) {
      {{ letters }}
    } @else {
      <ng-icon name="lucideUser" class="text-base" />
    }
  `,
})
export class Avatar {
  readonly name = input.required<string>();

  protected readonly letters = computed(() => initials(this.name()));
}
