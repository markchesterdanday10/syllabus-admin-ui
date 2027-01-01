import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormPage } from '../../forms/testing';
import { findButton } from '../../testing';
import { TablePagerComponent } from './table-pager.component';

// Moving between pages is covered by the spec of the table.
describe('TablePagerComponent', () => {
  let fixture: ComponentFixture<TablePagerComponent>;
  const changed = vi.fn<(page: number) => void>();

  beforeEach(() => {
    changed.mockReset();
    fixture = TestBed.createComponent(TablePagerComponent);
    fixture.componentInstance.pageChange.subscribe(changed);
  });

  async function show(page: number, pageSize: number, total: number): Promise<void> {
    fixture.componentRef.setInput('page', page);
    fixture.componentRef.setInput('pageSize', pageSize);
    fixture.componentRef.setInput('total', total);
    await fixture.whenStable();
  }

  const button = (name: string) =>
    findButton(fixture.nativeElement as HTMLElement, name) ?? expect.fail(`no "${name}"`);
  const isOff = (name: string) => button(name).getAttribute('aria-disabled') === 'true';

  it('keeps the focus on a button that has nowhere left to go', async () => {
    await show(1, 10, 20);
    expect(isOff('First page')).toBe(true);
    expect(isOff('Previous page')).toBe(true);
    button('Next page').focus();
    button('Next page').click();
    expect(changed).toHaveBeenCalledExactlyOnceWith(2);

    await show(2, 10, 20);

    expect(isOff('Next page')).toBe(true);
    expect(isOff('Last page')).toBe(true);
    expect(isOff('Previous page')).toBe(false);
    expect(button('Next page').disabled).toBe(false);
    expect(document.activeElement).toBe(button('Next page'));
    button('Next page').click();
    expect(changed).toHaveBeenCalledOnce();
  });

  it('offers the page size in use, because the address can ask for any', async () => {
    await show(1, 30, 45);

    expect(await new FormPage(fixture).options('Items per page:')).toEqual([
      '10',
      '25',
      '30',
      '50',
    ]);
  });
});
