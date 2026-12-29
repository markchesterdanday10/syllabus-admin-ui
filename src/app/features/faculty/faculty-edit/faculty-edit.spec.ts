import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { Router, provideRouter } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { Role, UpdateUserRequest, User } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { testUser } from '../../../layout/test-user';
import { FormPage, apiFailure } from '../../../shared/forms/testing';
import { FacultyService } from '../faculty.service';
import { FacultyEdit } from './faculty-edit';
import { FacultyForm } from './faculty-form';

const personWith = (changes: Partial<User> = {}) =>
  testUser({ id: 'u2', name: 'Rowan Ellery', role: 'faculty', ...changes });

describe('FacultyEdit', () => {
  const admin = testUser({ id: 'me' });
  const signedIn = signal<User | null>(admin);
  const get = vi.fn<(id: string) => Promise<User>>();
  const update = vi.fn<(id: string, request: UpdateUserRequest) => Promise<User>>();
  const success = vi.fn();
  const apiError = vi.fn();
  let fixture: ComponentFixture<FacultyEdit>;
  let page: FormPage<FacultyEdit>;

  beforeEach(() => {
    vi.resetAllMocks();
    signedIn.set(admin);
    get.mockImplementation((id) =>
      Promise.resolve(id === 'me' ? admin : personWith({ id, name: `Name of ${id}` })),
    );
    // Like the real service, which also updates the signed-in user.
    update.mockImplementation((id, request) => {
      const saved = { ...(id === 'me' ? admin : personWith({ id })), ...request };
      if (id === 'me') {
        signedIn.set(saved);
      }
      return Promise.resolve(saved);
    });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        { provide: AuthService, useValue: { user: signedIn } },
        { provide: FacultyService, useValue: { get, update } },
        { provide: NotifyService, useValue: { success, apiError } },
      ],
    });
    fixture = TestBed.createComponent(FacultyEdit);
    fixture.componentRef.setInput('id', 'u2');
    page = new FormPage(fixture);
  });

  const currentUrl = () => TestBed.inject(Router).url;

  async function chosen(label: string): Promise<string | undefined> {
    const field = await TestbedHarnessEnvironment.loader(fixture).getHarness(
      MatFormFieldHarness.with({ floatingLabelText: label }),
    );
    return (await field.getControl(MatSelectHarness))?.getValueText();
  }

  it('starts with the saved values, and shows the email as text', async () => {
    expect(await page.value('Employee ID')).toBe('2020-0001');
    expect(await page.value('Full name')).toBe('Name of u2');
    expect(await chosen('Department')).toBe('Web and Mobile Application Development');
    expect(await chosen('Role')).toBe('Faculty');
    expect(page.element.querySelector('dl')?.textContent).toContain('juan@example.com');
    expect(page.element.querySelectorAll('input')).toHaveLength(2);
  });

  it('saves the changes and opens the person', async () => {
    await page.type('Employee ID', ' EMP-0042 ');
    await page.type('Full name', ' Rowan Ellery, PhD ');
    await page.choose('Department', 'Business Analytics');
    await page.choose('Role', 'Area Chair');
    await page.submit();

    expect(update).toHaveBeenCalledExactlyOnceWith('u2', {
      employeeId: 'EMP-0042',
      name: 'Rowan Ellery, PhD',
      department: 'business-analytics',
      role: 'area-chair',
    });
    expect(success).toHaveBeenCalledExactlyOnceWith('Faculty member saved.');
    expect(currentUrl()).toBe('/faculty/u2');
  });

  it.each([
    ['Employee ID', '   ', 'Enter the employee ID.'],
    ['Employee ID', 'x'.repeat(41), 'Use at most 40 characters.'],
    ['Full name', '   ', 'Enter the full name.'],
    ['Full name', 'x'.repeat(121), 'Use at most 120 characters.'],
  ])('checks %s (%#)', async (label, text, message) => {
    await page.paste(label, text);
    await page.submit();

    expect(await page.errors(label)).toEqual([message]);
    expect(await page.isFocused(label)).toBe(true);
    expect(update).not.toHaveBeenCalled();
  });

  it.each([
    ['Employee ID', { employeeId: 'This employee ID is already in use.' }],
    ['Role', { role: 'The last administrator cannot be given another role.' }],
  ])('shows a conflict on %s and stays on the page', async (label, fieldErrors) => {
    const [message] = Object.values(fieldErrors);
    update.mockRejectedValue(apiFailure(409, { code: 'conflict', message, fieldErrors }));
    await page.submit();

    expect(await page.errors(label)).toEqual([message]);
    expect(await page.isFocused(label)).toBe(true);
    expect(apiError).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
    expect(currentUrl()).toBe('/');
  });

  it('reports any other failure and keeps what was typed', async () => {
    const failure = apiFailure(404, { code: 'not-found', message: 'User not found.' });
    update.mockRejectedValue(failure);
    await page.type('Full name', 'Typed');
    await page.submit();

    expect(apiError).toHaveBeenCalledExactlyOnceWith(failure);
    expect(await page.value('Full name')).toBe('Typed');
  });

  it('shows only the message when the person does not exist', async () => {
    get.mockRejectedValue(apiFailure(404, { code: 'not-found', message: 'User not found.' }));
    await page.settle();

    expect(page.element.querySelector('[role=alert]')?.textContent.trim()).toBe('User not found.');
    expect(page.element.querySelector('form, dl')).toBeNull();
  });

  it('shows the person of the newest address, whatever answers last', async () => {
    const answers = new Map<string, (person: User) => void>();
    get.mockImplementation((id) => new Promise((resolve) => answers.set(id, resolve)));
    fixture.detectChanges();
    fixture.componentRef.setInput('id', 'u3');
    fixture.detectChanges();

    answers.get('u3')?.(personWith({ id: 'u3', name: 'Second' }));
    answers.get('u2')?.(personWith({ id: 'u2', name: 'First' }));

    expect(await page.value('Full name')).toBe('Second');
  });

  it('starts over when the address changes to another person', async () => {
    await page.type('Full name', 'Not saved');

    fixture.componentRef.setInput('id', 'u3');

    expect(await page.value('Full name')).toBe('Name of u3');
  });

  describe('for the signed-in administrator', () => {
    beforeEach(() => fixture.componentRef.setInput('id', 'me'));

    it('saves other changes and opens their own page', async () => {
      await page.type('Full name', 'New name');
      await page.submit();

      expect(signedIn()?.name).toBe('New name');
      expect(currentUrl()).toBe('/faculty/me');
    });

    it.each<[string, Role, string]>([
      ['Area Chair', 'area-chair', '/faculty/me'],
      ['Faculty', 'faculty', '/my-files'],
    ])('lands on a page their new role can open: %s', async (label, role, url) => {
      await page.choose('Role', label);
      await page.submit();

      expect(signedIn()?.role).toBe(role);
      expect(currentUrl()).toBe(url);
    });
  });
});

describe('FacultyForm', () => {
  it('keeps what was typed when the same person arrives again', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: {} },
        { provide: FacultyService, useValue: {} },
        { provide: NotifyService, useValue: {} },
      ],
    });
    const fixture = TestBed.createComponent(FacultyForm);
    fixture.componentRef.setInput('person', personWith());
    const form = new FormPage(fixture);
    await form.type('Full name', 'Typed');

    fixture.componentRef.setInput('person', personWith());

    expect(await form.value('Full name')).toBe('Typed');
  });
});
