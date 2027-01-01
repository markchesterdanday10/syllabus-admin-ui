import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { FormPage, apiFailure, openFormPage } from '../../../shared/forms/testing';
import { SignupComponent } from './signup.component';

describe('SignupComponent', () => {
  const signup = vi.fn();
  const apiError = vi.fn();
  let page: FormPage<SignupComponent>;

  beforeEach(() => {
    vi.resetAllMocks();
    signup.mockResolvedValue({ role: 'faculty' });
    page = openFormPage(SignupComponent, { signup }, { apiError });
  });

  async function fillIn(): Promise<void> {
    await page.type('Employee ID', ' EMP-0042 ');
    await page.type('Full name', 'Rowan Ellery');
    await page.type('Email', 'rowan@example.com');
    await page.choose('Department', 'Business Analytics');
    await page.type('Password', 'correct-horse');
    await page.type('Confirm password', 'correct-horse');
  }

  it('asks for every field and focuses the first one', async () => {
    await page.submit();

    expect(await page.errors('Employee ID')).toEqual(['Enter your employee ID.']);
    expect(await page.errors('Full name')).toEqual(['Enter your full name.']);
    expect(await page.errors('Email')).toEqual(['Enter your email address.']);
    expect(await page.errors('Department')).toEqual(['Choose your department.']);
    expect(await page.errors('Password')).toEqual(['Enter a password.']);
    expect(await page.errors('Confirm password')).toEqual(['Enter the password again.']);
    expect(await page.isFocused('Employee ID')).toBe(true);
    expect(signup).not.toHaveBeenCalled();
  });

  it.each([
    ['Employee ID', '   ', 'Enter your employee ID.'],
    ['Employee ID', 'x'.repeat(41), 'Use at most 40 characters.'],
    ['Full name', 'x'.repeat(121), 'Use at most 120 characters.'],
    ['Password', 'x'.repeat(7), 'Use at least 8 characters.'],
    ['Password', 'x'.repeat(129), 'Use at most 128 characters.'],
    ['Confirm password', 'different', 'The passwords do not match.'],
  ])('checks %s (%#)', async (label, text, message) => {
    await fillIn();
    await page.type(label, text);

    await page.submit();

    expect(await page.errors(label)).toEqual([message]);
    expect(signup).not.toHaveBeenCalled();
  });

  it('does not cut off values that are too long', async () => {
    await fillIn();
    await page.submit();

    expect(page.element.querySelectorAll('[maxlength]')).toHaveLength(0);
  });

  it('focuses the department when it is the first problem', async () => {
    await page.type('Employee ID', 'EMP-0042');
    await page.type('Full name', 'Rowan Ellery');
    await page.type('Email', 'rowan@example.com');

    await page.submit();

    expect(await page.isFocused('Department')).toBe(true);
  });

  it('creates the account and opens the home page', async () => {
    await fillIn();
    await page.submit();

    expect(signup).toHaveBeenCalledExactlyOnceWith({
      employeeId: 'EMP-0042',
      name: 'Rowan Ellery',
      email: 'rowan@example.com',
      department: 'business-analytics',
      password: 'correct-horse',
    });
    expect(TestBed.inject(Router).url).toBe('/my-files');
  });

  it('shows server errors on their fields until each is edited', async () => {
    signup.mockRejectedValue(
      apiFailure(409, {
        code: 'conflict',
        message: 'Another account already uses these details.',
        // Not in page order, to check that focus follows the page.
        fieldErrors: { email: 'Email in use.', employeeId: 'Employee ID in use.' },
      }),
    );
    await fillIn();
    await page.submit();

    expect(await page.errors('Employee ID')).toEqual(['Employee ID in use.']);
    expect(await page.errors('Email')).toEqual(['Email in use.']);
    expect(await page.isFocused('Employee ID')).toBe(true);
    expect(apiError).not.toHaveBeenCalled();

    await page.type('Employee ID', 'EMP-0043');
    expect(await page.errors('Employee ID')).toEqual([]);
    expect(await page.errors('Email')).toEqual(['Email in use.']);
  });

  it('reports an error without a matching field as a notification', async () => {
    const failure = apiFailure(422, {
      code: 'validation-failed',
      message: 'Some values are not valid.',
      fieldErrors: { captcha: 'Missing.' },
    });
    signup.mockRejectedValue(failure);
    await fillIn();

    await page.submit();

    expect(apiError).toHaveBeenCalledExactlyOnceWith(failure);
  });
});
