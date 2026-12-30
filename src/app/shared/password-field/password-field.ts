import { Component, computed, input, signal } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEye, lucideEyeOff } from '@ng-icons/lucide';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';

/**
 * Password input with a show/hide button. Use it with `[formField]` like a native input: the field
 * is passed on to the inner input, which handles its value, errors and focus.
 */
@Component({
  host: { class: 'block' },
  imports: [FormField, HlmFieldImports, HlmInputGroupImports, NgIcon],
  providers: [provideIcons({ lucideEye, lucideEyeOff })],
  selector: 'app-password-field',
  template: `
    <div hlmField>
      <label hlmFieldLabel [for]="id()">{{ label() }}</label>
      <div hlmInputGroup>
        <input
          hlmInputGroupInput
          [id]="id()"
          [type]="visible() ? 'text' : 'password'"
          [formField]="formField()"
          [autocomplete]="autocomplete()"
          autocapitalize="none"
          spellcheck="false"
        />
        <div hlmInputGroupAddon align="inline-end">
          <button
            hlmInputGroupButton
            size="icon-xs"
            [attr.aria-label]="toggleLabel()"
            (click)="visible.set(!visible())"
          >
            <ng-icon [name]="visible() ? 'lucideEyeOff' : 'lucideEye'" />
          </button>
        </div>
      </div>
      @if (hint() && !showsError()) {
        <p hlmFieldDescription>{{ hint() }}</p>
      }
      <hlm-field-error>{{ formField()().errors()[0]?.message }}</hlm-field-error>
    </div>
  `,
})
export class PasswordField {
  readonly formField = input.required<FieldTree<string>>();
  readonly label = input.required<string>();
  readonly autocomplete = input.required<'current-password' | 'new-password'>();
  /** Makes room for the error once there is one. */
  readonly hint = input('');

  /** Unique on the page, because it starts with the name of the form. */
  protected readonly id = computed(() => this.formField()().name());
  protected readonly showsError = computed(() => {
    const field = this.formField()();
    return field.touched() && field.invalid();
  });

  protected readonly visible = signal(false);
  protected readonly toggleLabel = computed(
    () => `${this.visible() ? 'Hide' : 'Show'} ${this.label().toLowerCase()}`,
  );
}
