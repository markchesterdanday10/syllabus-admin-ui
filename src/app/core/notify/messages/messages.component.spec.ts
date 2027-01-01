import { Dialog } from '@angular/cdk/dialog';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { apiFailure } from '../../../shared/forms/testing';
import { press, textOf } from '../../../shared/testing';
import { ThemePreference } from '../../../shared/type/theme-preference.type';
import { ThemeService } from '../../theme/theme.service';
import { NotifyService } from '../notify.service';
import { MessagesComponent } from './messages.component';
import { LIVE_REGION_DELAY_MS } from './messages.constant';

@Component({ imports: [MessagesComponent], selector: 'app-any-page', template: '<app-messages />' })
class AnyPage {}

@Component({ selector: 'app-any-dialog', template: '' })
class AnyDialog {}

describe('MessagesComponent', () => {
  const theme = signal<ThemePreference>('light');
  let element: HTMLElement;
  let fixture: ComponentFixture<AnyPage>;
  let notify: NotifyService;

  beforeEach(() => {
    vi.useFakeTimers();
    // jsdom does not have it, and the toaster listens to it.
    vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }));
    TestBed.configureTestingModule({
      providers: [{ provide: ThemeService, useValue: { preference: theme } }],
    });
    notify = TestBed.inject(NotifyService);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  function render(): void {
    fixture = TestBed.createComponent(AnyPage);
    fixture.autoDetectChanges();
    element = document.querySelector('app-messages') ?? expect.fail('it is not in the page');
  }

  async function start(): Promise<void> {
    render();
    await pass();
  }

  /** Lets time pass, with a moment more for a message to show. */
  async function pass(ms = 0): Promise<void> {
    await vi.advanceTimersByTimeAsync(ms + LIVE_REGION_DELAY_MS + 50);
  }

  /** jsdom does not have popovers. In the browser, the one that was shown last is in front. */
  function stubPopovers(): HTMLElement[] {
    const open: HTMLElement[] = [];
    Object.assign(HTMLElement.prototype, {
      hidePopover(this: HTMLElement) {
        open.splice(open.indexOf(this), 1);
      },
      showPopover(this: HTMLElement) {
        open.push(this);
      },
    });
    onTestFinished(() => {
      Reflect.deleteProperty(HTMLElement.prototype, 'hidePopover');
      Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
    });
    return open;
  }

  const region = () =>
    element.querySelector('[aria-live=polite]') ?? expect.fail('there is no live region');
  /** What is on screen, with its button. */
  const shown = () => [...region().querySelectorAll('li')].map(textOf);

  it('keeps an early message until its live region has been in the page for a moment', async () => {
    notify.error('Could not reach the server.');
    render();

    await vi.advanceTimersByTimeAsync(LIVE_REGION_DELAY_MS - 1);
    expect(shown()).toEqual([]);

    await pass();
    expect(shown()).toEqual(['Could not reach the server. Dismiss']);
  });

  it('shows one message at a time', async () => {
    await start();
    notify.error('First.');
    await pass();

    notify.error('Second.');
    await pass();
    expect(shown()).toEqual(['Second. Dismiss']);

    notify.success('Third.');
    await pass();
    expect(shown()).toEqual(['Third.']);
  });

  it('skips a message that is replaced before it shows', async () => {
    await start();
    notify.error('First.');
    await vi.advanceTimersByTimeAsync(LIVE_REGION_DELAY_MS - 50);
    notify.success('Second.');

    await vi.advanceTimersByTimeAsync(LIVE_REGION_DELAY_MS - 1);
    expect(shown()).toEqual([]);

    await pass();
    expect(shown()).toEqual(['Second.']);
  });

  it('takes a success away after 5 seconds', async () => {
    await start();
    notify.success('Subject saved.');

    await pass(4500);
    expect(shown()).toEqual(['Subject saved.']);

    await pass(1000);
    expect(shown()).toEqual([]);
  });

  it('keeps an error until it is dismissed', async () => {
    await start();
    notify.error('It broke.');

    await pass(60_000);
    expect(shown()).toEqual(['It broke. Dismiss']);

    press(element, 'Dismiss');
    await pass(500);
    expect(shown()).toEqual([]);
  });

  it('interrupts screen readers only for an error', async () => {
    await start();
    const politeness = () => region().querySelector('li')?.getAttribute('aria-live');

    notify.success('Subject saved.');
    await pass();
    expect(politeness()).toBeNull();

    notify.error('It broke.');
    await pass();
    expect(politeness()).toBe('assertive');
  });

  it('reaches screen readers while a dialog hides the page from them', async () => {
    await start();
    TestBed.inject(Dialog).open(AnyDialog);

    notify.error('Your session has ended.');
    await pass();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.getAttribute('aria-hidden')).toBe('true');
    expect(region().closest('[aria-hidden=true]')).toBeNull();
  });

  it('moves in front of an open dialog, a moment before the text is there', async () => {
    const popovers = stubPopovers();
    await start();
    TestBed.inject(Dialog).open(AnyDialog);
    const dialog = popovers.at(-1);
    expect(popovers).toEqual([element, dialog]);

    notify.error('Your session has ended.');
    await vi.advanceTimersByTimeAsync(LIVE_REGION_DELAY_MS - 1);
    expect(popovers).toEqual([dialog, element]);
    expect(shown()).toEqual([]);

    await pass();
    expect(shown()).toEqual(['Your session has ended. Dismiss']);
  });

  it('does not touch its live region while nothing is open', async () => {
    stubPopovers();
    await start();
    const hide = vi.spyOn(element, 'hidePopover');

    notify.error('It broke.');
    await pass();

    expect(hide).not.toHaveBeenCalled();
  });

  it.each([
    ['dismissed', () => press(element, 'Dismiss')],
    ['replaced', () => notify.error('Another one.')],
  ])('gives the focus back when a message is %s', async (_, end) => {
    const field = document.body.appendChild(document.createElement('input'));
    onTestFinished(() => field.remove());
    await start();
    notify.error('It broke.');
    await pass();
    field.focus();
    element.querySelector('button')?.focus();

    end();
    await pass(500);

    expect(document.activeElement).toBe(field);
  });

  it('leaves the focus alone when it is somewhere else', async () => {
    const [before, now] = ['before', 'now'].map(() =>
      document.body.appendChild(document.createElement('input')),
    );
    onTestFinished(() => [before, now].forEach((field) => field.remove()));
    await start();
    notify.error('It broke.');
    await pass();
    before.focus();
    element.querySelector('button')?.focus();
    now.focus();

    notify.error('Another one.');
    await pass();

    expect(document.activeElement).toBe(now);
  });

  it('explains a failed request, but leaves an ended session to the interceptor', async () => {
    await start();
    notify.apiError(apiFailure(409, { code: 'conflict', message: 'It is in use.' }));
    await pass();

    notify.apiError(apiFailure(401, { code: 'unauthenticated', message: 'Please log in.' }));
    await pass();

    expect(shown()).toEqual(['It is in use. Dismiss']);
  });

  it('follows the theme', async () => {
    await start();
    notify.error('It broke.');
    await pass();
    const usedTheme = () => element.querySelector('[data-theme]')?.getAttribute('data-theme');
    expect(usedTheme()).toBe('light');

    theme.set('dark');
    await pass();
    expect(usedTheme()).toBe('dark');
  });
});
