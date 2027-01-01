import { ComponentFixture, TestBed } from '@angular/core/testing';
import { apiFailure } from '../forms/testing';
import { LoadStateComponent } from './load-state.component';

describe('LoadStateComponent', () => {
  let fixture: ComponentFixture<LoadStateComponent>;
  let element: HTMLElement;

  async function show(loading: boolean, error?: unknown): Promise<void> {
    fixture.componentRef.setInput('loading', loading);
    fixture.componentRef.setInput('error', error);
    await fixture.whenStable();
  }

  const alertText = () => element.querySelector('[role=alert]')?.textContent.trim();
  const button = () => element.querySelector('button');
  // By its name, because the role differs: Material's spinner is a progress bar, spartan's a status.
  const spinner = () => element.querySelector('[aria-label=Loading]');

  beforeEach(() => {
    fixture = TestBed.createComponent(LoadStateComponent);
    element = fixture.nativeElement as HTMLElement;
  });

  it('shows progress only while loading', async () => {
    await show(true);
    expect(spinner()).not.toBeNull();

    await show(false);
    expect(element.textContent.trim()).toBe('');
    expect(spinner()).toBeNull();
  });

  it('shows the message and keeps focus nearby when trying again', async () => {
    const retry = vi.fn();
    fixture.componentInstance.retry.subscribe(retry);
    await show(false, apiFailure(500, { code: 'internal-error', message: 'It broke.' }));
    expect(alertText()).toContain('It broke.');

    button()?.focus();
    button()?.click();
    await show(true);

    expect(retry).toHaveBeenCalledOnce();
    expect(alertText()).toBe('');
    expect(document.activeElement).toBe(element);
  });

  it('offers no second try for a record that does not exist', async () => {
    await show(false, apiFailure(404, { code: 'not-found', message: 'Subject not found.' }));

    expect(alertText()).toBe('Subject not found.');
    expect(button()).toBeNull();
  });

  it('offers no second try for a record the user may not see', async () => {
    await show(false, apiFailure(403, { code: 'forbidden', message: 'Not allowed.' }));

    expect(alertText()).toBe('Not allowed.');
    expect(button()).toBeNull();
  });

  it('leaves an ended session to the interceptor', async () => {
    await show(false, apiFailure(401, { code: 'unauthenticated', message: 'Please log in.' }));

    expect(element.textContent.trim()).toBe('');
  });
});
