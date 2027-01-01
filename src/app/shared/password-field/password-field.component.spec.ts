import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormField, form, required } from '@angular/forms/signals';
import { PasswordFieldComponent } from './password-field.component';

@Component({
  imports: [FormField, PasswordFieldComponent],
  selector: 'app-password-host',
  template: `
    <app-password-field
      label="New password"
      autocomplete="new-password"
      hint="At least 8 characters"
      [formField]="form.password"
    />
  `,
})
class PasswordHost {
  readonly model = signal({ password: '' });
  readonly form = form(this.model, (path) => required(path.password, { message: 'Enter it.' }));
}

describe('PasswordFieldComponent', () => {
  let fixture: ComponentFixture<PasswordHost>;
  let input: HTMLInputElement;
  let toggle: HTMLButtonElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(PasswordHost);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    input = element.querySelector('input') ?? expect.fail('no input');
    toggle = element.querySelector('button') ?? expect.fail('no button');
  });

  it('keeps the input and the form field in step', async () => {
    input.value = 'typed';
    input.dispatchEvent(new Event('input'));
    expect(fixture.componentInstance.model().password).toBe('typed');

    fixture.componentInstance.model.set({ password: 'set by code' });
    await fixture.whenStable();
    expect(input.value).toBe('set by code');
  });

  it('shows and hides the password without submitting or losing the value', async () => {
    input.value = 'secret';
    input.dispatchEvent(new Event('input'));

    expect(input.type).toBe('password');
    expect(toggle.type).toBe('button');
    expect(toggle.getAttribute('aria-label')).toBe('Show new password');

    toggle.click();
    await fixture.whenStable();
    expect(input.type).toBe('text');
    expect(input.value).toBe('secret');
    expect(toggle.getAttribute('aria-label')).toBe('Hide new password');

    toggle.click();
    await fixture.whenStable();
    expect(input.type).toBe('password');
  });

  it('sets autocomplete and describes the input with its hint, then its error', async () => {
    const description = () =>
      (input.getAttribute('aria-describedby') ?? '')
        .split(' ')
        .map((id) => document.getElementById(id)?.textContent.trim())
        .join(' ');

    expect(input.autocomplete).toBe('new-password');
    expect(description()).toBe('At least 8 characters');

    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(description()).toBe('Enter it.');
  });

  it('takes focus from the form field', () => {
    fixture.componentInstance.form.password().focusBoundControl();

    expect(document.activeElement).toBe(input);
  });
});
