import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormField, form, required } from '@angular/forms/signals';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { submitForm } from './submit-form';

@Component({
  imports: [FormField, HlmSelectImports],
  selector: 'app-select-form',
  template: `
    <hlm-select [formField]="form.department">
      <hlm-select-trigger><hlm-select-value /></hlm-select-trigger>
      <hlm-select-content *hlmSelectPortal>
        <hlm-select-item value="wmad">Web and mobile</hlm-select-item>
        <hlm-select-item value="ba">Business analytics</hlm-select-item>
      </hlm-select-content>
    </hlm-select>
  `,
})
class SelectForm {
  readonly form = form(signal({ department: '' }), (path) => required(path.department));
}

/** The select in `libs/ui` is ours to maintain. This covers what we changed in it for forms. */
describe('Select in a form', () => {
  let fixture: ComponentFixture<SelectForm>;
  let element: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(SelectForm);
    element = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  const button = () => element.querySelector('[role=combobox]') ?? expect.fail('no button');

  it('gets the focus when its choice is missing', async () => {
    const action = vi.fn();

    await submitForm(fixture.componentInstance.form, action, vi.fn());
    await fixture.whenStable();

    expect(action).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(button());
    expect(button().getAttribute('aria-invalid')).toBe('true');
  });

  it('passes the focus on to its button', () => {
    element.querySelector<HTMLElement>('hlm-select')?.focus();

    expect(document.activeElement).toBe(button());
  });

  it('highlights the option under the mouse only when the mouse moves', async () => {
    button().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await fixture.whenStable();
    const last = [...document.querySelectorAll('[role=option]')].at(-1) ?? expect.fail('no option');
    const mouseAt = async (clientY: number) => {
      last.dispatchEvent(new MouseEvent('mouseenter', { clientY }));
      last.dispatchEvent(new MouseEvent('mousemove', { clientY, bubbles: true }));
      await fixture.whenStable();
    };

    // The list opened under it, and then scrolled under it.
    await mouseAt(50);
    await mouseAt(50);
    expect(last.hasAttribute('data-highlighted')).toBe(false);

    await mouseAt(51);
    expect(last.hasAttribute('data-highlighted')).toBe(true);
  });
});
