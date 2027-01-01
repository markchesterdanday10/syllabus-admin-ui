import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { testUser } from '../../../layout/test-user';
import { FormPage, apiFailure, openFormPage } from '../../../shared/forms/testing';
import { AccountService } from '../account.service';
import { ProfileFormComponent } from './profile-form.component';

const user = signal(testUser());

@Component({
  imports: [ProfileFormComponent],
  selector: 'app-host',
  template: `<app-profile-form [user]="user()" />`,
})
class Host {
  protected readonly user = user;
}

describe('ProfileFormComponent', () => {
  const updateProfile = vi.fn();
  const apiError = vi.fn();
  const success = vi.fn();
  let page: FormPage<Host>;

  beforeEach(() => {
    vi.resetAllMocks();
    updateProfile.mockResolvedValue(undefined);
    user.set(testUser());
    TestBed.configureTestingModule({
      providers: [{ provide: AccountService, useValue: { updateProfile } }],
    });
    page = openFormPage(Host, {}, { apiError, success });
  });

  it('saves the changes', async () => {
    await page.settle();
    expect(page.labels()).toEqual(['Employee ID', 'Full name', 'Department']);
    expect(await page.value('Employee ID')).toBe('2020-0001');
    expect(await page.value('Full name')).toBe('Juan Dela Cruz, MSIT');

    await page.type('Employee ID', ' 2020-0002 ');
    await page.type('Full name', ' Juan Reyes ');
    await page.choose('Department', 'Business Analytics');
    await page.submit();

    expect(updateProfile).toHaveBeenCalledExactlyOnceWith({
      employeeId: '2020-0002',
      name: 'Juan Reyes',
      department: 'business-analytics',
    });
    expect(success).toHaveBeenCalledExactlyOnceWith('Profile saved.');
  });

  it('shows an area chair their department as text and leaves it out of the request', async () => {
    user.set(testUser({ role: 'area-chair' }));
    await page.settle();

    expect(page.labels()).toEqual(['Employee ID', 'Full name']);
    expect(page.element.querySelector('dl')?.textContent).toContain(
      'Web and Mobile Application Development',
    );
    expect(page.element.querySelector('dl')?.textContent).toContain('Only an administrator');

    await page.submit();
    expect(updateProfile).toHaveBeenCalledExactlyOnceWith({
      employeeId: '2020-0001',
      name: 'Juan Dela Cruz, MSIT',
    });
  });

  it.each([
    ['Employee ID', '  ', 'Enter your employee ID.'],
    ['Employee ID', 'x'.repeat(41), 'Use at most 40 characters.'],
    ['Full name', '', 'Enter your full name.'],
    ['Full name', 'x'.repeat(121), 'Use at most 120 characters.'],
  ])('checks %s (%#)', async (label, text, message) => {
    await page.type(label, text);
    await page.submit();

    expect(await page.errors(label)).toEqual([message]);
    expect(await page.isFocused(label)).toBe(true);
    expect(updateProfile).not.toHaveBeenCalled();
  });

  it('shows a duplicate employee ID on its field', async () => {
    updateProfile.mockRejectedValue(
      apiFailure(409, {
        code: 'conflict',
        message: 'Another account already uses these details.',
        fieldErrors: { employeeId: 'Employee ID in use.' },
      }),
    );
    await page.submit();

    expect(await page.errors('Employee ID')).toEqual(['Employee ID in use.']);
    expect(await page.isFocused('Employee ID')).toBe(true);
    expect(apiError).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
  });

  it('reports any other failure and keeps what was typed', async () => {
    const failure = apiFailure(500, { code: 'internal-error', message: 'It broke.' });
    updateProfile.mockRejectedValue(failure);
    await page.type('Full name', 'Juan Reyes');
    await page.submit();

    expect(apiError).toHaveBeenCalledExactlyOnceWith(failure);
    expect(await page.value('Full name')).toBe('Juan Reyes');
  });

  it('keeps what was typed when the same user changes, and starts over for another', async () => {
    await page.type('Full name', 'Unfinished');

    user.set(testUser({ email: 'new@example.com' }));
    await page.settle();
    expect(await page.value('Full name')).toBe('Unfinished');

    user.set(testUser({ id: 'user-2', name: 'Ana Cruz' }));
    await page.settle();
    expect(await page.value('Full name')).toBe('Ana Cruz');
  });
});
