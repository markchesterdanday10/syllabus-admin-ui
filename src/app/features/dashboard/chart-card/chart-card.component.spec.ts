import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ChartRow } from '../../../shared/interface/chart.interface';
import { stubCanvas } from '../testing-canvas';
import { ChartCardComponent } from './chart-card.component';

describe('ChartCardComponent', () => {
  let fixture: ComponentFixture<ChartCardComponent>;

  stubCanvas();

  async function show(rows: ChartRow[], listPath?: string): Promise<void> {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(ChartCardComponent);
    const inputs = {
      heading: 'Syllabi by status',
      category: 'Status',
      measure: 'Syllabi',
      rows,
      listPath,
    };
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    await fixture.whenStable();
  }

  const page = () => fixture.nativeElement as HTMLElement;
  const rows = () => [...page().querySelectorAll('tr')].map((row) => texts(row, 'th, td'));
  const texts = (parent: Element, selector: string) =>
    [...parent.querySelectorAll(selector)].map(({ textContent }) => textContent.trim());

  it('shows the counts as bars and as a named table', async () => {
    await show([
      { label: 'Needs review', count: 2, filter: { status: 'needs-review' } },
      { label: 'Approved', count: 0, filter: { status: 'approved' } },
    ]);

    expect(texts(page(), 'h2')).toEqual(['Syllabi by status']);
    expect(page().querySelector('table')?.getAttribute('aria-label')).toBe('Syllabi by status');
    expect(rows()).toEqual([
      ['Status', 'Syllabi'],
      ['Needs review', '2'],
      ['Approved', '0'],
    ]);
    expect(page().querySelector('app-bar-chart canvas')).not.toBeNull();
    expect(page().querySelector('a')).toBeNull();
  });

  it('links each row to the filtered list', async () => {
    await show([{ label: 'Approved', count: 1, filter: { status: 'approved' } }], '/syllabi');

    expect(page().querySelector('a')?.getAttribute('href')).toBe('/syllabi?status=approved');
  });

  it('leaves out bars that would all be empty', async () => {
    await show([{ label: 'Approved', count: 0, filter: {} }]);

    expect(page().querySelector('app-bar-chart')).toBeNull();
    expect(rows()).toHaveLength(2);
  });

  it('says so when there is nothing to count', async () => {
    await show([]);

    expect(texts(page(), 'p')).toEqual(['Nothing to count yet.']);
    expect(page().querySelector('app-bar-chart, table')).toBeNull();
  });
});
