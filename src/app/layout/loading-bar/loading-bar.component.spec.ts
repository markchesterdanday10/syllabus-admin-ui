import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { LoadingBarComponent } from './loading-bar.component';
import { LOADING_BAR_DELAY_MS } from './loading-bar.constant';

@Component({ template: '' })
class Page {}

describe('LoadingBarComponent', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  /** Starts loading a page and returns a function that lets it finish. */
  function startLoading() {
    let finish: (page: typeof Page) => void = () => undefined;
    const page = new Promise<typeof Page>((resolve) => (finish = resolve));
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'slow', loadComponent: () => page }])],
    });
    const fixture = TestBed.createComponent(LoadingBarComponent);
    fixture.autoDetectChanges();
    const navigation = TestBed.inject(Router).navigateByUrl('/slow');
    const element = fixture.nativeElement as HTMLElement;
    return {
      isShown: () => element.querySelector('[role="progressbar"]') !== null,
      finish: async () => {
        finish(Page);
        await vi.advanceTimersByTimeAsync(0);
        await navigation;
        await vi.advanceTimersByTimeAsync(20);
      },
    };
  }

  it('appears only when a page is slow, and goes away once it has loaded', async () => {
    const loading = startLoading();

    await vi.advanceTimersByTimeAsync(LOADING_BAR_DELAY_MS - 50);
    expect(loading.isShown()).toBe(false);

    await vi.advanceTimersByTimeAsync(100);
    expect(loading.isShown()).toBe(true);

    await loading.finish();
    expect(loading.isShown()).toBe(false);
  });

  it('never appears for a quick page', async () => {
    const loading = startLoading();
    await vi.advanceTimersByTimeAsync(LOADING_BAR_DELAY_MS - 50);

    await loading.finish();
    await vi.advanceTimersByTimeAsync(LOADING_BAR_DELAY_MS * 2);

    expect(loading.isShown()).toBe(false);
  });
});
