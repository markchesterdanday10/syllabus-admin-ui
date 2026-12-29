import { HttpErrorResponse } from '@angular/common/http';
import { Component, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ApiErrorBody } from '../../core/models';
import { NotifyService } from '../../core/notify/notify.service';

// Test support for pages with a form. Only imported by specs.

@Component({ selector: 'app-any-page', template: '' })
class AnyPage {}

/** Opens a page with stubbed services. Every address exists, so `Router.url` shows navigation. */
export function openFormPage<T>(
  page: Type<T>,
  auth: Partial<AuthService>,
  notify: Partial<NotifyService>,
  inputs: Record<string, unknown> = {},
): FormPage<T> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: '**', component: AnyPage }]),
      { provide: AuthService, useValue: auth },
      { provide: NotifyService, useValue: notify },
    ],
  });
  const fixture = TestBed.createComponent(page);
  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }
  return new FormPage(fixture);
}

export function apiFailure(status: number, error: ApiErrorBody): HttpErrorResponse {
  return new HttpErrorResponse({ status, error });
}

/** Drives a page the way a user does, finding fields by their label. */
export class FormPage<T> {
  private readonly loader: ReturnType<typeof TestbedHarnessEnvironment.loader>;

  constructor(private readonly fixture: ComponentFixture<T>) {
    this.loader = TestbedHarnessEnvironment.loader(fixture);
  }

  get element(): HTMLElement {
    return this.fixture.nativeElement as HTMLElement;
  }

  get submitButton(): HTMLButtonElement {
    const button = this.element.querySelector<HTMLButtonElement>('button[type=submit]');
    if (!button) {
      throw new Error('The page has no submit button.');
    }
    return button;
  }

  settle(): Promise<void> {
    return this.fixture.whenStable().then(() => undefined);
  }

  async type(label: string, text: string): Promise<void> {
    await (await this.input(label)).setValue(text);
  }

  /** Fills a field at once. `type` sends every key, which is too slow for long text. */
  async paste(label: string, text: string): Promise<void> {
    const input = await (await this.input(label)).host();
    await input.setInputValue(text);
    await input.dispatchEvent('input');
  }

  async value(label: string): Promise<string> {
    return (await this.input(label)).getValue();
  }

  async leave(label: string): Promise<void> {
    const input = await this.input(label);
    await input.focus();
    await input.blur();
  }

  async choose(label: string, option: string): Promise<void> {
    const select = await (await this.field(label)).getControl(MatSelectHarness);
    await select?.open();
    await select?.clickOptions({ text: option });
  }

  async submit(): Promise<void> {
    // Fields are connected to the form when the page first renders.
    await this.settle();
    this.submitButton.click();
    await this.settle();
  }

  async errors(label: string): Promise<string[]> {
    return (await this.field(label)).getTextErrors();
  }

  async isFocused(label: string): Promise<boolean> {
    const control = await (await this.field(label)).getControl();
    return (await control?.host())?.isFocused() ?? false;
  }

  private field(label: string): Promise<MatFormFieldHarness> {
    return this.loader.getHarness(MatFormFieldHarness.with({ floatingLabelText: label }));
  }

  private async input(label: string): Promise<MatInputHarness> {
    const input = await (await this.field(label)).getControl(MatInputHarness);
    if (!input) {
      throw new Error(`"${label}" is not a text field.`);
    }
    return input;
  }
}
