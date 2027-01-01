import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { User } from '../../core/models';
import { testUser } from '../../layout/test-user';
import { formatDate } from '../../shared/format';
import { FormPage, openFormPage } from '../../shared/forms/testing';
import { nameOf, press } from '../../shared/testing';
import { AccountComponent } from './account.component';

describe('AccountComponent', () => {
  const user = signal<User | null>(null);
  const auth = { user, updateUser: (changed: User) => user.set(changed), clearSession: vi.fn() };
  const success = vi.fn();
  let page: FormPage<AccountComponent>;

  beforeEach(async () => {
    success.mockReset();
    user.set(testUser());
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    page = openFormPage(AccountComponent, auth, { success });
    await page.settle();
  });

  const texts = (selector: string) =>
    [...page.element.querySelectorAll(selector)].map((e) => e.textContent.trim());
  const person = () => texts('.person p');

  it('shows who is signed in, with the role as text', () => {
    expect(texts('h1')).toEqual(['Account']);
    expect(person()).toEqual([
      'Juan Dela Cruz, MSIT',
      'Administrator',
      `Joined ${formatDate('2026-01-01T00:00:00.000Z')}`,
    ]);
    expect(texts('h2')).toEqual(['Profile', 'Email', 'Password', 'Delete account']);
    expect(page.labels()).not.toContain('Role');
  });

  it('shows a name that looks like HTML as it was typed', async () => {
    user.set(testUser({ name: '<b>Ana</b>' }));
    await page.settle();

    expect(person()[0]).toBe('<b>Ana</b>');
  });

  it('gives every field and button its own name', () => {
    // A select can be a button too, but its name is its label.
    const buttons = [...page.element.querySelectorAll('button:not([role=combobox])')].map(nameOf);

    expect(page.labels()).toHaveLength(9);
    expect(new Set(page.labels()).size).toBe(9);
    expect(new Set(buttons).size).toBe(buttons.length);
  });

  it('connects every label to its own field, although the forms have fields in common', () => {
    const fields = [...page.element.querySelectorAll('label')].map(({ control }) => control);

    expect(fields).not.toContain(null);
    expect(new Set(fields).size).toBe(9);
  });

  it('saves one form without touching what was typed in the others', async () => {
    await page.type('Full name', 'Unfinished');
    await page.type('New password', 'unfinished');
    await page.type('New email', 'new@example.com');
    await page.type('Password to change email', 'password123');
    press(page.element, 'Change email');

    const http = TestBed.inject(HttpTestingController);
    const call = await vi.waitFor(() => http.expectOne('/api/account/email'));
    call.flush(testUser({ email: 'new@example.com' }));
    await vi.waitFor(() => expect(success).toHaveBeenCalledExactlyOnceWith('Email changed.'));
    await page.settle();

    http.verify();
    expect(texts('app-email-form p')).toEqual(['You log in with new@example.com.']);
    expect(await page.value('New email')).toBe('');
    expect(await page.value('Full name')).toBe('Unfinished');
    expect(await page.value('New password')).toBe('unfinished');
  });

  it('shows a saved name at the top', async () => {
    await page.type('Full name', 'Juan Reyes');
    press(page.element, 'Save profile');

    const http = TestBed.inject(HttpTestingController);
    const call = await vi.waitFor(() => http.expectOne('/api/account'));
    call.flush(testUser({ name: 'Juan Reyes' }));

    await vi.waitFor(() => expect(person()[0]).toBe('Juan Reyes'));
  });

  it('stays as it is while the login page opens after the session ended', async () => {
    user.set(null);
    await page.settle();

    expect(person()[0]).toBe('Juan Dela Cruz, MSIT');
  });
});
