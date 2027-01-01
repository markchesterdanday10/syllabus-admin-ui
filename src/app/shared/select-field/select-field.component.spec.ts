import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormField, form, required } from '@angular/forms/signals';
import { submitForm } from '../forms/submit-form';
import { SelectOption } from '../interface/select-option.interface';
import { SelectFieldComponent } from './select-field.component';

type Color = 'red' | 'blue';

@Component({
  imports: [FormField, SelectFieldComponent],
  selector: 'app-select-host',
  template: `
    <app-select-field label="Color" [options]="options" [formField]="form.color" />
    <app-select-field label="Second color" [options]="options" [formField]="form.second" />
  `,
})
class SelectHost {
  readonly options: SelectOption<Color>[] = [
    { value: 'red', label: 'Dark red' },
    { value: 'blue', label: 'Light blue' },
  ];
  readonly model = signal<{ color: Color | ''; second: Color | '' }>({ color: '', second: 'red' });
  readonly form = form(this.model, (path) => required(path.color, { message: 'Choose a color.' }));
}

describe('SelectFieldComponent', () => {
  let fixture: ComponentFixture<SelectHost>;
  let element: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(SelectHost);
    element = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  const button = (label: string) => {
    const found = [...element.querySelectorAll('label')].find(
      (l) => l.textContent.trim() === label,
    );
    return found?.control ?? expect.fail(`no control for ${label}`);
  };

  it('shows the label of the value, also before it was opened', async () => {
    expect(button('Second color').textContent.trim()).toBe('Dark red');

    fixture.componentInstance.model.update((model) => ({ ...model, second: 'blue' }));
    await fixture.whenStable();
    expect(button('Second color').textContent.trim()).toBe('Light blue');
  });

  it('puts the choice into the form', async () => {
    button('Color').click();
    await fixture.whenStable();
    const options = [...document.querySelectorAll<HTMLElement>('[role=option]')];
    expect(options.map((option) => option.textContent.trim())).toEqual(['Dark red', 'Light blue']);

    options[1].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.model().color).toBe('blue');
    expect(button('Color').textContent.trim()).toBe('Light blue');
  });

  it('says that a choice is required only where it is', () => {
    expect(button('Color').getAttribute('aria-required')).toBe('true');
    expect(button('Second color').hasAttribute('aria-required')).toBe(false);
  });

  it('gets the focus and shows its error when the choice is missing', async () => {
    await submitForm(fixture.componentInstance.form, vi.fn(), vi.fn());
    await fixture.whenStable();

    const color = button('Color');
    expect(document.activeElement).toBe(color);
    expect(color.getAttribute('aria-invalid')).toBe('true');
    const descriptions = (color.getAttribute('aria-describedby') ?? '').split(' ');
    expect(descriptions.map((id) => document.getElementById(id)?.textContent.trim())).toEqual([
      'Choose a color.',
    ]);
  });
});
