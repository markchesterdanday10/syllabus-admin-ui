import { testUser } from '../../layout/test-user';
import { canOpenFaculty } from './faculty-access';

describe('canOpenFaculty', () => {
  const person = testUser({ id: 'user-2', department: 'wmad' });

  it('allows administrators, and area chairs of the same department', () => {
    const admin = testUser({ role: 'administrator', department: 'business-analytics' });
    expect(canOpenFaculty(admin, person)).toBe(true);
    expect(canOpenFaculty(testUser({ role: 'area-chair' }), person)).toBe(true);
  });

  it('refuses everyone else', () => {
    const otherChair = testUser({ role: 'area-chair', department: 'business-analytics' });
    expect(canOpenFaculty(otherChair, person)).toBe(false);
    expect(canOpenFaculty(testUser({ role: 'faculty' }), person)).toBe(false);
    expect(canOpenFaculty(null, person)).toBe(false);
  });
});
