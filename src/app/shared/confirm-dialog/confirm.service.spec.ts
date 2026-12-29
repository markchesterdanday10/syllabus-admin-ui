import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { NotifyService } from '../../core/notify/notify.service';
import { ConfirmOptions, ConfirmService } from './confirm.service';

@Component({ template: '' })
class Page {}

describe('ConfirmService', () => {
  const notify = { apiError: vi.fn() };
  const action = vi.fn<() => Promise<void>>();
  let loader: HarnessLoader;

  // The first load can outlast a test's own waiting time on a busy machine.
  beforeAll(() => import('./confirm-dialog'), 30_000);

  beforeEach(() => {
    notify.apiError.mockReset();
    action.mockReset().mockResolvedValue();
    TestBed.configureTestingModule({
      providers: [
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
        { provide: NotifyService, useValue: notify },
      ],
    });
    loader = TestbedHarnessEnvironment.documentRootLoader(TestBed.createComponent(Page));
  });

  afterEach(() => TestBed.inject(MatDialog).closeAll());

  async function open(changes: Partial<ConfirmOptions> = {}) {
    const result = TestBed.inject(ConfirmService).open({
      title: 'Delete subject?',
      message: 'This cannot be undone.',
      confirmLabel: 'Delete',
      action,
      ...changes,
    });
    const dialog = await vi.waitFor(() => loader.getHarness(MatDialogHarness));
    // Wrapped, because returning the promise itself would wait for the dialog to close.
    return { dialog, result: { closed: result } };
  }

  const button = (text: string) => loader.getHarness(MatButtonHarness.with({ text }));
  const dialogs = () => loader.getAllHarnesses(MatDialogHarness);

  /** An action that finishes when told to. */
  function pendingAction() {
    let settle: { resolve: () => void; reject: (error: unknown) => void } | undefined;
    action.mockImplementation(
      () => new Promise<void>((resolve, reject) => (settle = { resolve, reject })),
    );
    return {
      resolve: () => settle?.resolve(),
      reject: (error: unknown) => settle?.reject(error),
    };
  }

  it('asks in an alert dialog that is named and described by its text', async () => {
    const { dialog } = await open();
    const describedBy = document.getElementById((await dialog.getAriaDescribedby()) ?? '');
    const labelledBy = document.getElementById((await dialog.getAriaLabelledby()) ?? '');

    expect(await dialog.getRole()).toBe('alertdialog');
    expect(labelledBy?.textContent).toBe('Delete subject?');
    expect(describedBy?.textContent).toBe('This cannot be undone.');
  });

  it('focuses Cancel first, so Enter does not confirm by accident', async () => {
    // jsdom has no layout, and elements without a size are skipped when looking for a focus target.
    const width = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(1);
    onTestFinished(() => width.mockRestore());

    await open();

    await vi.waitFor(async () => expect(await (await button('Cancel')).isFocused()).toBe(true));
  });

  it('resolves to false without running the action when cancelled', async () => {
    const { result } = await open();

    await (await button('Cancel')).click();

    expect(await result.closed).toBe(false);
    expect(action).not.toHaveBeenCalled();
    expect(await dialogs()).toHaveLength(0);
  });

  it('shows progress and cannot be closed or confirmed again while the action runs', async () => {
    const running = pendingAction();
    const { dialog, result } = await open();
    const confirm = await button('Delete');

    await confirm.focus();
    await confirm.click();
    await confirm.click();
    expect(await confirm.isFocused()).toBe(true);
    // Presses Escape.
    await dialog.close();

    expect(action).toHaveBeenCalledOnce();
    expect(await dialogs()).toHaveLength(1);
    expect(document.querySelector('mat-dialog-container mat-spinner')).not.toBeNull();
    expect(await (await confirm.host()).getAttribute('aria-disabled')).toBe('true');
    expect(await (await button('Cancel')).isDisabled()).toBe(true);

    running.resolve();
    expect(await result.closed).toBe(true);
    expect(await dialogs()).toHaveLength(0);
  });

  it('closes, reports the error and resolves to false when the action fails', async () => {
    const running = pendingAction();
    const error = new Error('offline');
    const { result } = await open();

    await (await button('Delete')).click();
    running.reject(error);

    expect(await result.closed).toBe(false);
    expect(notify.apiError).toHaveBeenCalledExactlyOnceWith(error);
    expect(await dialogs()).toHaveLength(0);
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
    expect(await dialogs()).toHaveLength(1);
  });

  it('styles only a destructive action as dangerous', async () => {
    const { result } = await open({ destructive: true });
    expect(await (await (await button('Delete')).host()).hasClass('destructive')).toBe(true);
    await (await button('Cancel')).click();
    await result.closed;

    await open();
    expect(await (await (await button('Delete')).host()).hasClass('destructive')).toBe(false);
  });
});
