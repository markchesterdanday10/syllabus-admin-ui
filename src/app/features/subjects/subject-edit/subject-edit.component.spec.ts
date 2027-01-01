import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Subject } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { FormPage, apiFailure } from '../../../shared/forms/testing';
import { SubjectFormComponent } from '../subject-form/subject-form.component';
import { SubjectsService } from '../subjects.service';
import { subjectWith } from '../testing';
import { SubjectEditComponent } from './subject-edit.component';

describe('SubjectEditComponent', () => {
  const get = vi.fn<(id: string) => Promise<Subject>>();
  const update = vi.fn();
  const success = vi.fn();
  let fixture: ComponentFixture<SubjectEditComponent>;
  let page: FormPage<SubjectEditComponent>;

  beforeEach(() => {
    vi.resetAllMocks();
    get.mockImplementation((id) => Promise.resolve(subjectWith({ id, title: `Title of ${id}` })));
    update.mockImplementation((id: string) => Promise.resolve({ id }));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        { provide: NotifyService, useValue: { success } },
        { provide: SubjectsService, useValue: { get, update } },
      ],
    });
    fixture = TestBed.createComponent(SubjectEditComponent);
    fixture.componentRef.setInput('id', 's1');
    page = new FormPage(fixture);
  });

  it('starts with the saved values', async () => {
    expect(await page.value('Course code')).toBe('WEB-101');
    expect(await page.value('Title')).toBe('Title of s1');
    expect(await page.value('Credit units')).toBe('2.5');
    expect(await page.value('Description')).toBe('First line\nSecond line');
  });

  it('saves the changes and opens the subject', async () => {
    await page.type('Title', 'New title');
    await page.submit();

    expect(update).toHaveBeenCalledExactlyOnceWith('s1', {
      courseCode: 'WEB-101',
      title: 'New title',
      creditUnits: 2.5,
      description: 'First line\nSecond line',
    });
    expect(success).toHaveBeenCalledExactlyOnceWith('Subject saved.');
    expect(TestBed.inject(Router).url).toBe('/subjects/s1');
  });

  it('shows only the message when the subject does not exist', async () => {
    get.mockRejectedValue(apiFailure(404, { code: 'not-found', message: 'Subject not found.' }));
    await page.settle();

    expect(page.element.querySelector('[role=alert]')?.textContent.trim()).toBe(
      'Subject not found.',
    );
    expect(page.element.querySelector('form')).toBeNull();
  });

  it('shows the subject of the newest address, whatever answers last', async () => {
    const answers = new Map<string, (subject: Subject) => void>();
    get.mockImplementation((id) => new Promise((resolve) => answers.set(id, resolve)));
    fixture.detectChanges();
    fixture.componentRef.setInput('id', 's2');
    fixture.detectChanges();

    answers.get('s2')?.(subjectWith({ id: 's2', title: 'Second' }));
    answers.get('s1')?.(subjectWith({ id: 's1', title: 'First' }));

    expect(await page.value('Title')).toBe('Second');
  });

  it('starts over when the address changes to another subject', async () => {
    await page.type('Title', 'Not saved');

    fixture.componentRef.setInput('id', 's2');

    expect(await page.value('Title')).toBe('Title of s2');
  });
});

describe('SubjectFormComponent', () => {
  it('keeps what was typed when the same subject arrives again', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: NotifyService, useValue: {} },
        { provide: SubjectsService, useValue: {} },
      ],
    });
    const fixture = TestBed.createComponent(SubjectFormComponent);
    fixture.componentRef.setInput('subject', subjectWith());
    const form = new FormPage(fixture);
    await form.type('Title', 'Typed');

    fixture.componentRef.setInput('subject', subjectWith());

    expect(await form.value('Title')).toBe('Typed');
  });
});
