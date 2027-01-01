import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SyllabusComment } from '../../../core/models';
import { formatDateTime } from '../../../shared/format';
import { FormPage, apiFailure, openFormPage } from '../../../shared/forms/testing';
import { SyllabiService } from '../syllabi.service';
import { SyllabusCommentsComponent } from './syllabus-comments.component';

const LABEL = 'Add a comment';
const syllabusId = signal('x1');

@Component({
  imports: [SyllabusCommentsComponent],
  selector: 'app-host',
  template: `<app-syllabus-comments [syllabusId]="syllabusId()" />`,
})
class Host {
  protected readonly syllabusId = syllabusId;
}

function commentWith(changes: Partial<SyllabusComment> = {}): SyllabusComment {
  return {
    id: 'c1',
    syllabusId: 'x1',
    author: { id: 'u2', name: 'Ana Cruz', department: 'business-analytics' },
    body: 'Please add the reading list.',
    createdAt: '2026-06-03T09:00:00.000Z',
    ...changes,
  };
}

/** A call that is answered when the test says so. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => (resolve = done));
  return { promise, resolve };
}

describe('SyllabusCommentsComponent', () => {
  const listComments = vi.fn();
  const addComment = vi.fn();
  const apiError = vi.fn();
  const success = vi.fn();
  let page: FormPage<Host>;

  beforeEach(() => {
    vi.resetAllMocks();
    syllabusId.set('x1');
    listComments.mockResolvedValue([commentWith()]);
    addComment.mockResolvedValue(commentWith({ id: 'c9', body: 'Posted now.' }));
    TestBed.configureTestingModule({
      providers: [{ provide: SyllabiService, useValue: { listComments, addComment } }],
    });
  });

  function start(): void {
    page = openFormPage(Host, {}, { apiError, success });
  }

  async function open(): Promise<void> {
    start();
    await page.settle();
  }

  const heading = () => page.element.querySelector('h2')?.textContent;
  const bodies = () => [...page.element.querySelectorAll('li .body')].map((e) => e.textContent);
  /** Not the first alert of the page, because an error of the form can be one too. */
  const alertText = () =>
    page.element.querySelector('app-load-state [role=alert]')?.textContent.trim();
  const isEmpty = () => page.element.textContent.includes('No comments yet.');
  const textarea = () => page.element.querySelector('textarea') as HTMLTextAreaElement;

  /** `page` waits until nothing is loading, which is too late for some cases. */
  async function postNow(text: string): Promise<void> {
    await vi.waitFor(() => expect(textarea()).not.toBeNull());
    TestBed.tick();
    textarea().value = text;
    textarea().dispatchEvent(new Event('input'));
    const calls = addComment.mock.calls.length;
    page.submitButton.click();
    await vi.waitFor(() => expect(addComment).toHaveBeenCalledTimes(calls + 1));
  }

  it('shows the comments in the order of the API, with their number', async () => {
    const newest = commentWith({
      id: 'c2',
      author: { id: 'u3', name: 'Sam Torres', department: 'wmad' },
      body: 'First line\nSecond line',
      createdAt: '2026-06-04T10:30:00.000Z',
    });
    listComments.mockResolvedValue([newest, commentWith()]);
    await open();

    expect(listComments).toHaveBeenCalledExactlyOnceWith('x1');
    expect(heading()).toBe('Comments (2)');
    expect(bodies()).toEqual(['First line\nSecond line', 'Please add the reading list.']);
    const first = page.element.querySelector('li');
    expect(first?.querySelector('.author')?.textContent).toBe('Sam Torres');
    expect(first?.querySelector('.details')?.textContent.trim().replace(/\s+/g, ' ')).toBe(
      `Web and Mobile Application Development · ${formatDateTime(newest.createdAt)}`,
    );
    expect(first?.querySelector('time')?.getAttribute('datetime')).toBe(newest.createdAt);
  });

  it('shows text that looks like HTML as it was typed', async () => {
    const body = '<img src=x onerror=alert(1)> <b>bold</b> &amp;';
    listComments.mockResolvedValue([commentWith({ body })]);
    await open();

    expect(bodies()).toEqual([body]);
    expect(page.element.querySelector('li img, li b')).toBeNull();
  });

  it('says when there are no comments', async () => {
    listComments.mockResolvedValue([]);
    await open();

    expect(heading()).toBe('Comments (0)');
    expect(isEmpty()).toBe(true);
    expect(page.element.querySelector('ul')).toBeNull();
  });

  it('adds a posted comment at the top and empties the form', async () => {
    await open();
    await page.type(LABEL, '  Posted now.\nThanks.  ');
    page.submitButton.focus();
    await page.submit();

    expect(addComment).toHaveBeenCalledExactlyOnceWith('x1', { body: 'Posted now.\nThanks.' });
    expect(bodies()).toEqual(['Posted now.', 'Please add the reading list.']);
    expect(heading()).toBe('Comments (2)');
    expect(listComments).toHaveBeenCalledOnce();
    expect(success).toHaveBeenCalledExactlyOnceWith('Comment posted.');
    expect(await page.value(LABEL)).toBe('');
    expect(await page.errors(LABEL)).toEqual([]);
    expect(textarea().getAttribute('aria-invalid')).not.toBe('true');
    // In the empty field, the focus would leave an error behind when it moves on.
    expect(document.activeElement).toBe(page.submitButton);
  });

  it('puts each further comment above the one before', async () => {
    await open();
    await page.type(LABEL, 'One');
    await page.submit();
    addComment.mockResolvedValue(commentWith({ id: 'c10', body: 'Posted later.' }));
    await page.type(LABEL, 'Two');
    await page.submit();

    expect(bodies()).toEqual(['Posted later.', 'Posted now.', 'Please add the reading list.']);
  });

  it.each([
    ['nothing', '', 'Enter a comment.'],
    ['only spaces', ' \n ', 'Enter a comment.'],
    ['2001 characters', 'x'.repeat(2001), 'Use at most 2000 characters.'],
  ])('does not post %s', async (_what, text, message) => {
    await open();
    await page.type(LABEL, text);
    await page.submit();

    expect(await page.errors(LABEL)).toEqual([message]);
    expect(await page.isFocused(LABEL)).toBe(true);
    expect(addComment).not.toHaveBeenCalled();
  });

  it('names the limit of the text, unless there is an error', async () => {
    const limit = 'Up to 2000 characters';
    await open();
    const description = () =>
      (textarea().getAttribute('aria-describedby') ?? '')
        .split(' ')
        .map((id) => document.getElementById(id)?.textContent.trim());
    expect(description()).toEqual([limit]);

    await page.submit();
    expect(description()).toEqual(['Enter a comment.']);
    expect(page.element.textContent).not.toContain(limit);

    await page.type(LABEL, 'My text');
    await page.submit();
    expect(description()).toEqual([limit]);
  });

  it('posts 2000 characters, not counting spaces around them', async () => {
    await open();
    await page.type(LABEL, ` ${'x'.repeat(2000)} `);
    await page.submit();

    expect(addComment).toHaveBeenCalledExactlyOnceWith('x1', { body: 'x'.repeat(2000) });
  });

  it('shows a rejected text on the field and keeps it', async () => {
    addComment.mockRejectedValue(
      apiFailure(400, {
        code: 'validation-failed',
        message: 'Check the form.',
        fieldErrors: { body: 'Not allowed.' },
      }),
    );
    await open();
    await page.type(LABEL, 'My text');
    await page.submit();

    expect(await page.errors(LABEL)).toEqual(['Not allowed.']);
    expect(await page.isFocused(LABEL)).toBe(true);
    expect(await page.value(LABEL)).toBe('My text');
    expect(apiError).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
  });

  it('reports any other failure, keeps the text and can post it again', async () => {
    const failure = apiFailure(500, { code: 'internal-error', message: 'It broke.' });
    addComment.mockRejectedValueOnce(failure);
    await open();
    await page.type(LABEL, 'My text');
    await page.submit();

    expect(apiError).toHaveBeenCalledExactlyOnceWith(failure);
    expect(success).not.toHaveBeenCalled();
    expect(await page.value(LABEL)).toBe('My text');
    expect(bodies()).toEqual(['Please add the reading list.']);

    await page.submit();
    expect(bodies()).toEqual(['Posted now.', 'Please add the reading list.']);
  });

  it('posts once when the button is pressed twice, and locks the text meanwhile', async () => {
    const answer = deferred<SyllabusComment>();
    addComment.mockReturnValue(answer.promise);
    await open();
    await page.type(LABEL, 'My text');
    await page.submit();
    expect(textarea().readOnly).toBe(true);

    // Past the button, as a second submit event would.
    page.element.querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
    answer.resolve(commentWith({ id: 'c9', body: 'Posted now.' }));

    await vi.waitFor(() => expect(textarea().readOnly).toBe(false));
    expect(addComment).toHaveBeenCalledOnce();
    expect(bodies()).toEqual(['Posted now.', 'Please add the reading list.']);
  });

  it('loads again after a failure', async () => {
    listComments.mockRejectedValueOnce(
      apiFailure(500, { code: 'internal-error', message: 'It broke.' }),
    );
    await open();
    expect(alertText()).toContain('It broke.');
    expect(heading()).toBe('Comments');
    expect(isEmpty()).toBe(false);

    page.element.querySelector<HTMLButtonElement>('app-load-state button')?.click();
    await page.settle();

    expect(alertText()).toBe('');
    expect(bodies()).toEqual(['Please add the reading list.']);
  });

  it.each([
    ['without it', [commentWith()]],
    ['with it', [commentWith({ id: 'c9', body: 'Posted now.' }), commentWith()]],
  ])('keeps a comment posted while the list loads, which arrives %s', async (_how, answer) => {
    const list = deferred<SyllabusComment[]>();
    listComments.mockReturnValue(list.promise);
    start();
    await postNow('My text');

    await vi.waitFor(() => expect(bodies()).toEqual(['Posted now.']));
    expect(heading()).toBe('Comments');

    list.resolve(answer);
    await vi.waitFor(() => expect(heading()).toBe('Comments (2)'));
    expect(bodies()).toEqual(['Posted now.', 'Please add the reading list.']);
  });

  it('never shows a late list on another syllabus', async () => {
    const late = deferred<SyllabusComment[]>();
    const other = commentWith({ id: 'c5', syllabusId: 'x2', body: 'On the other one.' });
    listComments.mockImplementation((id: string) =>
      id === 'x1' ? late.promise : Promise.resolve([other]),
    );
    start();
    await vi.waitFor(() => expect(listComments).toHaveBeenCalledWith('x1'));

    syllabusId.set('x2');
    await vi.waitFor(() => expect(bodies()).toEqual(['On the other one.']));
    late.resolve([commentWith()]);
    await page.settle();

    expect(bodies()).toEqual(['On the other one.']);
  });

  it('starts over for another syllabus', async () => {
    const other = deferred<SyllabusComment[]>();
    await open();
    await page.type(LABEL, 'One');
    await page.submit();
    await page.type(LABEL, 'Unfinished');

    listComments.mockReturnValue(other.promise);
    syllabusId.set('x2');

    // Nothing of the first syllabus may stay while the second one loads.
    await vi.waitFor(() => expect(bodies()).toEqual([]));
    expect(heading()).toBe('Comments');
    expect(textarea().value).toBe('');

    other.resolve([]);
    await vi.waitFor(() => expect(isEmpty()).toBe(true));
  });

  it('adds a late response only to the syllabus it was posted on', async () => {
    const late = deferred<SyllabusComment>();
    addComment.mockReturnValueOnce(late.promise);
    await open();
    await postNow('For the first one');

    listComments.mockResolvedValue([]);
    syllabusId.set('x2');
    await page.settle();

    // The new form is not held up by the post that is still running.
    addComment.mockResolvedValueOnce(commentWith({ id: 'c7', syllabusId: 'x2', body: 'Second' }));
    await page.type(LABEL, 'Second');
    await page.submit();
    expect(addComment).toHaveBeenLastCalledWith('x2', { body: 'Second' });
    await page.type(LABEL, 'Unfinished');

    late.resolve(commentWith({ id: 'c9', body: 'For the first one' }));
    await vi.waitFor(() => expect(success).toHaveBeenCalledTimes(2));
    await page.settle();

    expect(bodies()).toEqual(['Second']);
    expect(await page.value(LABEL)).toBe('Unfinished');
  });
});
