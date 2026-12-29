import { Provider } from '@angular/core';
import {
  MAT_FORM_FIELD_DEFAULT_OPTIONS,
  MatFormFieldDefaultOptions,
} from '@angular/material/form-field';

/**
 * How form fields look. Material hides the label of `fill` fields at our compact density, so every
 * field must be `outline`. `dynamic` lets a long error take a second line without covering what
 * is below it.
 *
 * Provided by the layouts and not in app.config.ts, which would put Material's form code in the
 * initial bundle. A dialog with fields needs it too: pass `viewContainerRef` when opening one.
 */
export const FORM_FIELD_DEFAULTS: Provider = {
  provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
  useValue: {
    appearance: 'outline',
    subscriptSizing: 'dynamic',
  } satisfies MatFormFieldDefaultOptions,
};
