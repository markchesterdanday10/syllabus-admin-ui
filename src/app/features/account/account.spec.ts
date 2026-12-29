import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { User } from '../../core/models';
import { testUser } from '../../layout/test-user';
import { formatDate } from '../../shared/format';
import { FormPage, openFormPage } from '../../shared/forms/testing';
import { Account } from './account';

describe('Account', () => {
  const user = signal<User | null>(null);
  const auth = { user, updateUser: (changed: User) => user.set(changed), clearSession: vi.fn() };
  const success = vi.fn();
  let page: FormPage<Account>;

  beforeEach(async () => {
    success.mockReset();
    user.set(testUser());
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    page = openFormPage(Account, auth, { success });
    await page.settle();
  });

  const texts = (selector: string) =>
    [...page.element.querySelectorAll(selector)].map((e) => e.textContent.trim());
  const press = (text: string) =>
    [...page.element.querySelectorAll('button')]
      .find((button) => button.textContent.trim() === text)
      ?.click();
  const person = () => texts('.person p');

  it('shows who is signed in, with the role as text', () => {
    expect(texts('h1')).toEqual(['Account']);
    expect(person()).toEqual([
      'Juan Dela Cruz, MSIT',
      'Administrator',
      `Joined ${formatDate('2026-01-01T00:00:00.000Z')}`,
    ]);
    expect(texts('h2')).toEqual(['Profile']);
    expect(texts('mat-label')).not.toContain('Role');
  });

  it('shows a name that looks like HTML as it was typed', async () => {
    user.set(testUser({ name: '<b>Ana</b>' }));
    await page.settle();

    expect(person()[0]).toBe('<b>Ana</b>');
  });

  it('shows a saved name at the top', async () => {
    await page.type('Full name', 'Juan Reyes');
    press('Save profile');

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
