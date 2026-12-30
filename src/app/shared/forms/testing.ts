import { HttpErrorResponse } from '@angular/common/http';
import { Component, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ApiErrorBody } from '../../core/models';
import { NotifyService } from '../../core/notify/notify.service';
import { textOf } from '../testing';

// Test support for pages with a form. Only imported by specs.

// The forms for a password have a hidden username for password managers, which needs no label.
const CONTROLS = 'input:not([hidden]), textarea, [role=combobox]';

// `mat-error` can go once no form uses Material.
const ERRORS = 'mat-error, [role=alert]';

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
  constructor(private readonly fixture: ComponentFixture<T>) {}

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

  /** The labels of all fields, without the marker of required ones. */
  labels(): string[] {
    return this.controls().map((control) => labelsOf(control)[0]);
  }

  /** Replaces what is in a text field. */
  async type(label: string, text: string): Promise<void> {
    await this.settle();
    const field = this.field(label);
    if (!isTextField(field)) {
      throw new Error(`"${label}" is not a text field.`);
    }
    field.focus();
    field.value = text;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    await this.settle();
  }

  /** The text of a field, or the chosen option of a select. */
  async value(label: string): Promise<string> {
    await this.settle();
    const field = this.field(label);
    return isTextField(field) ? field.value : textOf(field);
  }

  async leave(label: string): Promise<void> {
    await this.settle();
    const field = this.field(label);
    field.focus();
    field.blur();
    await this.settle();
  }

  /** What a select offers. Leaves it open. */
  async options(label: string): Promise<string[]> {
    return (await this.open(label)).map(textOf);
  }

  async choose(label: string, option: string): Promise<void> {
    const choice = (await this.open(label)).find((candidate) => textOf(candidate) === option);
    if (!choice) {
      throw new Error(`"${label}" does not offer "${option}".`);
    }
    choice.click();
    await this.settle();
  }

  async submit(): Promise<void> {
    // Fields are connected to the form when the page first renders.
    await this.settle();
    this.submitButton.click();
    await this.settle();
  }

  /** The errors a screen reader reads out with a field. */
  async errors(label: string): Promise<string[]> {
    await this.settle();
    return referenced(this.field(label), 'aria-describedby')
      .filter((element) => element.matches(ERRORS))
      .map(textOf);
  }

  async isFocused(label: string): Promise<boolean> {
    await this.settle();
    return this.field(label) === document.activeElement;
  }

  /** Opens a select. Its options are in an overlay, outside the page. */
  private async open(label: string): Promise<HTMLElement[]> {
    await this.settle();
    const field = this.field(label);
    // Material listens on the element inside. From there, the click also reaches the field itself.
    ((field.firstElementChild as HTMLElement | null) ?? field).click();
    await this.settle();
    return [...document.querySelectorAll<HTMLElement>('[role=option]')];
  }

  private field(label: string): HTMLElement {
    const field = this.controls().find((control) => labelsOf(control).includes(label));
    if (!field) {
      throw new Error(`There is no field "${label}". Found: ${this.labels().join(', ')}.`);
    }
    return field;
  }

  private controls(): HTMLElement[] {
    return [...this.element.querySelectorAll<HTMLElement>(CONTROLS)];
  }
}

function isTextField(element: HTMLElement): element is HTMLInputElement | HTMLTextAreaElement {
  return element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement;
}

/** What names a control. The label of a Material select is followed by its value. */
function labelsOf(control: HTMLElement): string[] {
  const label = control.getAttribute('aria-label');
  const labels = (control as Partial<HTMLInputElement>).labels ?? [];
  return [
    ...(label === null ? [] : [label]),
    ...[...referenced(control, 'aria-labelledby'), ...labels].map(textOf),
  ];
}

/** The elements that an attribute lists by id. */
function referenced(element: HTMLElement, attribute: string): HTMLElement[] {
  return (element.getAttribute(attribute) ?? '')
    .split(/\s+/)
    .map((id) => document.getElementById(id))
    .filter((found) => found !== null);
}
