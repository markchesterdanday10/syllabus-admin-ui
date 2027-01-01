import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TableSearchComponent } from './table-search.component';

describe('TableSearchComponent', () => {
  let fixture: ComponentFixture<TableSearchComponent>;
  let box: HTMLInputElement;
  const changed = vi.fn<(search: string) => void>();

  beforeEach(() => {
    vi.useFakeTimers();
    changed.mockReset();
    fixture = TestBed.createComponent(TableSearchComponent);
    fixture.componentRef.setInput('label', 'Search subjects');
    setValue('');
    fixture.componentInstance.valueChange.subscribe(changed);
    box = (fixture.nativeElement as HTMLElement).querySelector('input') ?? expect.fail('no input');
  });

  afterEach(() => vi.useRealTimers());

  function setValue(value: string): void {
    fixture.componentRef.setInput('value', value);
    fixture.detectChanges();
  }

  function type(text: string): void {
    box.value = text;
    box.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  it('reports a search once, after a pause in typing', () => {
    type('w');
    vi.advanceTimersByTime(200);
    type('web ');
    vi.advanceTimersByTime(299);
    expect(changed).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(changed).toHaveBeenCalledExactlyOnceWith('web');
  });

  it('keeps the space the user has just typed when the search takes effect', () => {
    type('web ');
    vi.advanceTimersByTime(300);
    setValue('web');

    expect(box.value).toBe('web ');
  });

  it('follows Back and Forward, but not while the user is typing', () => {
    setValue('earlier');
    expect(box.value).toBe('earlier');

    type('new');
    setValue('');
    expect(box.value).toBe('new');
  });

  it('does not report a search that is already in use', () => {
    setValue('web');
    type('web ');
    vi.advanceTimersByTime(300);

    expect(changed).not.toHaveBeenCalled();
  });

  it('drops an unreported search when cleared or removed', () => {
    type('web');
    fixture.componentInstance.clear();
    fixture.detectChanges();
    vi.advanceTimersByTime(300);
    expect(box.value).toBe('');

    type('web');
    fixture.destroy();
    vi.advanceTimersByTime(300);
    expect(changed).not.toHaveBeenCalled();
  });
});
