import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form } from '@angular/forms/signals';
import { HlmInput } from '@spartan-ng/helm/input';

@Component({
  imports: [FormField, HlmInput],
  selector: 'app-early-text-host',
  template: '<input hlmInput [formField]="form.title" />',
})
class HostComponent {
  readonly model = signal({ title: 'From the app' });
  protected readonly form = form(this.model);
}

describe('text typed before the app is ready', () => {
  /** Stands in for the field that the server rendered, which the app takes over. */
  function open(fromServer: string, typed: string) {
    const field = document.createElement('input');
    field.defaultValue = fromServer;
    field.value = typed;
    const create = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((name: string) =>
      name === 'input' ? field : create(name),
    );
    const fixture = TestBed.createComponent(HostComponent);
    TestBed.tick();
    return { field, model: fixture.componentInstance.model };
  }

  afterEach(() => vi.restoreAllMocks());

  it('stays, and reaches the form', () => {
    const { field, model } = open('', 'Typed early');

    expect(field.value).toBe('Typed early');
    expect(model().title).toBe('Typed early');
  });

  it('can be an emptied field', () => {
    const { field, model } = open('From the app', '');

    expect(field.value).toBe('');
    expect(model().title).toBe('');
  });

  it('is not what the server wrote itself', () => {
    const { field, model } = open('From the server', 'From the server');

    expect(field.value).toBe('From the app');
    expect(model().title).toBe('From the app');
  });
});
