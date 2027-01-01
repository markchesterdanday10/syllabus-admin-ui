import { BreakpointObserver } from '@angular/cdk/layout';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Chart } from 'chart.js';
import { BehaviorSubject } from 'rxjs';
import { ThemeService } from '../../../core/theme/theme.service';
import { ThemePreference } from '../../../shared/type/theme-preference.type';
import { stubCanvas } from '../testing-canvas';
import { BarChartComponent } from './bar-chart.component';

describe('BarChartComponent', () => {
  const preference = signal<ThemePreference>('system');
  const systemIsDark = new BehaviorSubject({ matches: false });
  let fixture: ComponentFixture<BarChartComponent>;

  stubCanvas();

  beforeEach(async () => {
    preference.set('system');
    TestBed.configureTestingModule({
      providers: [
        { provide: BreakpointObserver, useValue: { observe: () => systemIsDark } },
        { provide: ThemeService, useValue: { preference } },
      ],
    });
    fixture = TestBed.createComponent(BarChartComponent);
    fixture.componentRef.setInput('measure', 'People');
    fixture.componentRef.setInput('bars', [
      { label: 'Web and Mobile Application Development', count: 4 },
      { label: 'Business Analytics', count: 0 },
    ]);
    await fixture.whenStable();
  });

  const host = () => fixture.nativeElement as HTMLElement;
  const chart = () => {
    const canvas = host().querySelector('canvas');
    return canvas ? Chart.getChart(canvas) : undefined;
  };

  it('draws one bar for each count, with long labels on several lines', () => {
    expect(chart()?.data.datasets).toHaveLength(1);
    expect(chart()?.data.datasets[0].data).toEqual([4, 0]);
    expect(chart()?.data.labels).toEqual([
      ['Web and Mobile', 'Application', 'Development'],
      ['Business Analytics'],
    ]);
  });

  it('is hidden from screen readers and as high as its rows', async () => {
    expect(host().getAttribute('aria-hidden')).toBe('true');
    const before = parseInt(host().style.height);

    fixture.componentRef.setInput('bars', [{ label: 'Business Analytics', count: 1 }]);
    await fixture.whenStable();

    expect(parseInt(host().style.height)).toBeLessThan(before);
  });

  it('draws new counts, and draws again when the theme changes', async () => {
    const first = chart();
    fixture.componentRef.setInput('bars', [{ label: 'Business Analytics', count: 1 }]);
    await fixture.whenStable();
    const second = chart();
    expect(second).not.toBe(first);
    expect(second?.data.datasets[0].data).toEqual([1]);

    preference.set('dark');
    await fixture.whenStable();
    const third = chart();
    expect(third).not.toBe(second);

    systemIsDark.next({ matches: true });
    await fixture.whenStable();
    expect(chart()).not.toBe(third);
  });

  it('cleans up when it goes away', () => {
    const canvas = host().querySelector('canvas');
    fixture.destroy();

    expect(canvas && Chart.getChart(canvas)).toBeUndefined();
  });
});

describe('BarChartComponent with the real theme', () => {
  const root = document.documentElement;
  let fixture: ComponentFixture<BarChartComponent>;
  let changeSystem: (matches: boolean) => void;

  stubCanvas();

  beforeEach(async () => {
    reset();
    changeSystem = stubSystem();
    stubColors();
    fixture = TestBed.createComponent(BarChartComponent);
    fixture.componentRef.setInput('measure', 'People');
    fixture.componentRef.setInput('bars', [{ label: 'Business Analytics', count: 1 }]);
    await fixture.whenStable();
  });

  afterEach(reset);

  function reset(): void {
    localStorage.clear();
    root.style.colorScheme = '';
    root.classList.remove('dark');
  }

  /** A light system. jsdom has no `matchMedia`, and the CDK listens to it in the older way. */
  function stubSystem(): (matches: boolean) => void {
    const query = Object.assign(new EventTarget(), {
      matches: false,
      addListener: (listener: EventListener) => query.addEventListener('change', listener),
      removeListener: (listener: EventListener) => query.removeEventListener('change', listener),
    });
    vi.stubGlobal('matchMedia', () => query);
    return (matches) => {
      query.matches = matches;
      query.dispatchEvent(Object.assign(new Event('change'), { matches }));
    };
  }

  /** The theme's colors follow the class. jsdom does not work out variables. */
  function stubColors(): void {
    const real = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element) => {
      const color = root.classList.contains('dark') ? 'white' : 'black';
      return new Proxy(real(element), {
        get: (style, key): unknown => (key === 'color' ? color : Reflect.get(style, key)),
      });
    });
  }

  function barColor(): unknown {
    const canvas = (fixture.nativeElement as HTMLElement).querySelector('canvas');
    return canvas && Chart.getChart(canvas)?.data.datasets[0].backgroundColor;
  }

  it('reads the new colors when a theme is picked', async () => {
    expect(barColor()).toBe('black');

    TestBed.inject(ThemeService).setPreference('dark');
    await fixture.whenStable();
    expect(barColor()).toBe('white');

    TestBed.inject(ThemeService).setPreference('system');
    await fixture.whenStable();
    expect(barColor()).toBe('black');
  });

  it('reads the new colors when the system changes', async () => {
    changeSystem(true);
    await vi.waitFor(() => expect(barColor()).toBe('white'));

    changeSystem(false);
    await vi.waitFor(() => expect(barColor()).toBe('black'));
  });
});
