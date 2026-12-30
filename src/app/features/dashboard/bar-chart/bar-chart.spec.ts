import { BreakpointObserver } from '@angular/cdk/layout';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Chart } from 'chart.js';
import { BehaviorSubject } from 'rxjs';
import { ThemePreference, ThemeService } from '../../../core/theme/theme.service';
import { stubCanvas } from '../testing-canvas';
import { BarChart } from './bar-chart';

describe('BarChart', () => {
  const preference = signal<ThemePreference>('system');
  const systemIsDark = new BehaviorSubject({ matches: false });
  let fixture: ComponentFixture<BarChart>;

  stubCanvas();

  beforeEach(async () => {
    preference.set('system');
    TestBed.configureTestingModule({
      providers: [
        { provide: BreakpointObserver, useValue: { observe: () => systemIsDark } },
        { provide: ThemeService, useValue: { preference } },
      ],
    });
    fixture = TestBed.createComponent(BarChart);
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
