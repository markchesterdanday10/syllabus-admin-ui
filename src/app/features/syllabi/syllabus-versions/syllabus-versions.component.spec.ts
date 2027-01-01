import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SyllabusVersion } from '../../../core/models';
import { formatDate } from '../../../shared/format';
import { apiFailure } from '../../../shared/forms/testing';
import { SyllabiService } from '../syllabi.service';
import { SyllabusVersionsComponent } from './syllabus-versions.component';

function versionWith(changes: Partial<SyllabusVersion> = {}): SyllabusVersion {
  return {
    id: 'v1',
    syllabusId: 'x1',
    title: 'Web Fundamentals (draft 1)',
    description: 'First line\nSecond line',
    status: 'needs-revisions',
    subject: { id: 's1', courseCode: 'WEB-101', title: 'Web Fundamentals' },
    schoolYear: { id: 'y1', title: 'SY 2026-2027' },
    file: null,
    version: 1,
    replacedBy: { id: 'u3', name: 'Sam Torres', department: 'wmad' },
    replacedAt: '2026-06-03T09:00:00.000Z',
    ...changes,
  };
}

/** A call that is answered when the test says so. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => (resolve = done));
  return { promise, resolve };
}

describe('SyllabusVersionsComponent', () => {
  const listVersions = vi.fn();
  let fixture: ComponentFixture<SyllabusVersionsComponent>;
  let element: HTMLElement;

  beforeEach(() => {
    vi.resetAllMocks();
    listVersions.mockResolvedValue([versionWith()]);
    TestBed.configureTestingModule({
      providers: [{ provide: SyllabiService, useValue: { listVersions } }],
    });
    fixture = TestBed.createComponent(SyllabusVersionsComponent);
    fixture.componentRef.setInput('syllabusId', 'x1');
    element = fixture.nativeElement as HTMLElement;
  });

  const summaries = () =>
    [...element.querySelectorAll('summary')].map((e) => e.textContent.trim().replace(/\s+/g, ' '));
  const details = (version: Element | null) =>
    [...(version?.querySelectorAll('dl > div') ?? [])].map((row) => [
      row.querySelector('dt')?.textContent,
      row.querySelector('dd')?.textContent,
    ]);
  const isEmpty = () => element.textContent.includes('No past versions.');

  it('lists the versions, newest first, all closed', async () => {
    const newest = versionWith({ id: 'v2', version: 2, replacedAt: '2026-06-08T09:00:00.000Z' });
    listVersions.mockResolvedValue([newest, versionWith()]);
    await fixture.whenStable();

    expect(listVersions).toHaveBeenCalledExactlyOnceWith('x1');
    expect(summaries()).toEqual([
      `Version 2, replaced ${formatDate(newest.replacedAt)} by Sam Torres`,
      `Version 1, replaced ${formatDate(versionWith().replacedAt)} by Sam Torres`,
    ]);
    expect(element.querySelector('time')?.getAttribute('datetime')).toBe(newest.replacedAt);
    expect(element.querySelector('details[open]')).toBeNull();
  });

  it('shows what the version contained', async () => {
    const file = { name: 'web-day.pdf', mimeType: 'application/pdf', sizeBytes: 1000 };
    listVersions.mockResolvedValue([versionWith({ file })]);
    await fixture.whenStable();

    expect(details(element.querySelector('details'))).toEqual([
      ['Title', 'Web Fundamentals (draft 1)'],
      ['Status', 'Needs revisions'],
      ['Subject', 'WEB-101: Web Fundamentals'],
      ['School year', 'SY 2026-2027'],
      ['File', 'web-day.pdf'],
      ['Description', 'First line\nSecond line'],
    ]);
  });

  it('has no file row without a file', async () => {
    await fixture.whenStable();

    expect(details(element.querySelector('details')).map(([label]) => label)).toEqual([
      'Title',
      'Status',
      'Subject',
      'School year',
      'Description',
    ]);
  });

  it('shows text that looks like HTML as it was typed', async () => {
    const text = '<b>bold</b> &amp;';
    listVersions.mockResolvedValue([versionWith({ title: text, description: text })]);
    await fixture.whenStable();

    const values = details(element.querySelector('details')).map(([, value]) => value);
    expect([values.at(0), values.at(-1)]).toEqual([text, text]);
    expect(element.querySelector('b')).toBeNull();
  });

  it('says when there are none', async () => {
    listVersions.mockResolvedValue([]);
    await fixture.whenStable();

    expect(isEmpty()).toBe(true);
    expect(element.querySelector('details')).toBeNull();
  });

  it('loads again after a failure', async () => {
    listVersions.mockRejectedValueOnce(
      apiFailure(500, { code: 'internal-error', message: 'It broke.' }),
    );
    await fixture.whenStable();
    expect(element.querySelector('[role=alert]')?.textContent).toContain('It broke.');
    expect(isEmpty()).toBe(false);

    element.querySelector('button')?.click();
    await fixture.whenStable();

    expect(summaries()).toHaveLength(1);
    expect(element.querySelector('[role=alert]')?.textContent.trim()).toBe('');
  });

  it('never shows the versions of another syllabus', async () => {
    const late = deferred<SyllabusVersion[]>();
    const second = deferred<SyllabusVersion[]>();
    listVersions.mockReturnValueOnce(late.promise).mockReturnValueOnce(second.promise);
    await vi.waitFor(() => expect(listVersions).toHaveBeenCalledWith('x1'));

    fixture.componentRef.setInput('syllabusId', 'x2');
    await vi.waitFor(() => expect(listVersions).toHaveBeenLastCalledWith('x2'));
    late.resolve([versionWith()]);
    second.resolve([versionWith({ id: 'v7', version: 7 })]);
    await fixture.whenStable();
    expect(summaries().map((text) => text.split(',')[0])).toEqual(['Version 7']);

    const third = deferred<SyllabusVersion[]>();
    listVersions.mockReturnValueOnce(third.promise);
    fixture.componentRef.setInput('syllabusId', 'x3');
    await vi.waitFor(() => expect(summaries()).toEqual([]));
    expect(isEmpty()).toBe(false);

    third.resolve([]);
    await fixture.whenStable();
    expect(isEmpty()).toBe(true);
  });
});
