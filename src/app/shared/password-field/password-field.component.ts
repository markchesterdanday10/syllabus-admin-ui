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
  templateUrl: './password-field.component.html',
})
export class PasswordFieldComponent {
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
