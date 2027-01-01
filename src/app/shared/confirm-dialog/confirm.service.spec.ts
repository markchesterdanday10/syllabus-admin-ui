import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotifyService } from '../../core/notify/notify.service';
import { ConfirmOptions } from '../interface/confirm-options.interface';
import { findButton, openDialog, press, pressEscape } from '../testing';
import { ConfirmService } from './confirm.service';

// Marks spartan's destructive button.
const DANGEROUS = '.text-destructive';

@Component({ template: '' })
class Page {}

describe('ConfirmService', () => {
  const notify = { apiError: vi.fn() };
  const action = vi.fn<() => Promise<void>>();
  let fixture: ComponentFixture<Page>;

  // The first load can outlast a test's own waiting time on a busy machine.
  beforeAll(() => import('./confirm-dialog.component'), 30_000);

  beforeEach(() => {
    notify.apiError.mockReset();
    action.mockReset().mockResolvedValue();
    TestBed.configureTestingModule({
      providers: [{ provide: NotifyService, useValue: notify }],
    });
    fixture = TestBed.createComponent(Page);
  });

  async function open(changes: Partial<ConfirmOptions> = {}) {
    const result = TestBed.inject(ConfirmService).open({
      title: 'Delete subject?',
      message: 'This cannot be undone.',
      confirmLabel: 'Delete',
      action,
      ...changes,
    });
    const dialog = await vi.waitFor(openDialog);
    await settle();
    // Wrapped, because returning the promise itself would wait for the dialog to close.
    return { dialog, result: { closed: result } };
  }

  /** Long enough for a dialog that is wrongly closing to be gone. */
  async function settle(): Promise<void> {
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
  }

  const button = (name: string) =>
    findButton(openDialog(), name) ?? expect.fail(`no "${name}" button`);
  const clickNextToDialog = () =>
    (document.querySelector<HTMLElement>('.cdk-overlay-backdrop') ?? expect.fail()).click();
  const dialogCount = () => document.querySelectorAll('[role=alertdialog]').length;
  /** The spinner. Screen readers hear "Please wait" instead. */
  const spinner = () => button('Delete').querySelector('[aria-hidden=true]');
  const announcements = () =>
    [...document.querySelectorAll('[aria-live]')].map((region) => region.textContent);

  /** An action that finishes when told to. */
  function pendingAction() {
    let finish: { resolve: () => void; reject: (error: unknown) => void } | undefined;
    action.mockImplementation(
      () => new Promise<void>((resolve, reject) => (finish = { resolve, reject })),
    );
    return {
      resolve: () => finish?.resolve(),
      reject: (error: unknown) => finish?.reject(error),
    };
  }

  it('asks in an alert dialog that is named and described by its text', async () => {
    const { dialog } = await open();
    const describedBy = document.getElementById(dialog.getAttribute('aria-describedby') ?? '');
    const labelledBy = document.getElementById(dialog.getAttribute('aria-labelledby') ?? '');

    expect(labelledBy?.textContent).toBe('Delete subject?');
    expect(describedBy?.textContent).toBe('This cannot be undone.');
  });

  it('focuses Cancel first, so Enter does not confirm by accident', async () => {
    // jsdom has no layout, and elements without a size are skipped when looking for a focus target.
    const width = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(1);
    onTestFinished(() => width.mockRestore());

    await open();

    await vi.waitFor(() => expect(document.activeElement).toBe(button('Cancel')));
  });

  it('resolves to false without running the action when cancelled', async () => {
    const { result } = await open();

    press(openDialog(), 'Cancel');

    expect(await result.closed).toBe(false);
    expect(action).not.toHaveBeenCalled();
    expect(dialogCount()).toBe(0);
  });

  it.each([
    ['Escape', pressEscape],
    ['a click next to the dialog', clickNextToDialog],
  ])('resolves to false without running the action on %s', async (_, close) => {
    const { result } = await open();

    close();

    expect(await result.closed).toBe(false);
    expect(action).not.toHaveBeenCalled();
    expect(dialogCount()).toBe(0);
  });

  it('shows progress and cannot be closed or confirmed again while the action runs', async () => {
    const running = pendingAction();
    const { result } = await open();
    const confirm = button('Delete');
    expect(spinner()).toBeNull();

    confirm.focus();
    confirm.click();
    confirm.click();
    await settle();
    expect(document.activeElement).toBe(confirm);
    pressEscape();
    clickNextToDialog();
    await settle();

    expect(action).toHaveBeenCalledOnce();
    expect(dialogCount()).toBe(1);
    expect(spinner()).not.toBeNull();
    expect(confirm.getAttribute('aria-disabled')).toBe('true');
    expect(button('Cancel').disabled).toBe(true);
    await vi.waitFor(() => expect(announcements()).toContain('Please wait'));

    running.resolve();
    expect(await result.closed).toBe(true);
    expect(dialogCount()).toBe(0);
  });

  it('does not run the action anymore once it is closing', async () => {
    const { result } = await open();

    press(openDialog(), 'Cancel');
    press(openDialog(), 'Delete');

    expect(await result.closed).toBe(false);
    expect(action).not.toHaveBeenCalled();
  });

  it('closes, reports the error and resolves to false when the action fails', async () => {
    const running = pendingAction();
    const error = new Error('offline');
    const { result } = await open();

    press(openDialog(), 'Delete');
    running.reject(error);

    expect(await result.closed).toBe(false);
    expect(notify.apiError).toHaveBeenCalledExactlyOnceWith(error);
    expect(dialogCount()).toBe(0);
  });

  it('ignores a second request while a dialog is open', async () => {
    await open();

    const second = TestBed.inject(ConfirmService).open({
      title: 'Other?',
      message: '',
      confirmLabel: 'Other',
      action,
    });

    expect(await second).toBe(false);
    expect(dialogCount()).toBe(1);
  });

  it('styles only a destructive action as dangerous', async () => {
    const { result } = await open({ destructive: true });
    expect(button('Delete').matches(DANGEROUS)).toBe(true);
    expect(button('Cancel').matches(DANGEROUS)).toBe(false);
    press(openDialog(), 'Cancel');
    await result.closed;

    await open();
    expect(button('Delete').matches(DANGEROUS)).toBe(false);
  });
});
