import { Component, computed, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { SelectOption } from '../interface/select-option.interface';

/**
 * Select with its label and error. Use it with `[formField]` like a native input: the field is passed
 * on to the inner select, which handles its value, errors and focus.
 */
@Component({
  host: { class: 'block' },
  imports: [FormField, HlmFieldImports, HlmSelectImports],
  selector: 'app-select-field',
  templateUrl: './select-field.component.html',
})
export class SelectFieldComponent<T extends string> {
  readonly formField = input.required<FieldTree<T>>();
  readonly label = input.required<string>();
  readonly options = input.required<readonly SelectOption<T>[]>();

  /** Templates cannot check a field of type `T`. The type of `options` keeps other values out. */
  protected readonly textField = computed(() => this.formField() as unknown as FieldTree<string>);
  /** Unique on the page, because it starts with the name of the form. */
  protected readonly id = computed(() => this.formField()().name());
  /** The button has to know the label of its choice before the list was ever open. */
  protected readonly labelOf = computed(() => {
    const labels = new Map<string, string>(
      this.options().map(({ value, label }) => [value, label]),
    );
    return (value: string) => labels.get(value) ?? value;
  });
}
