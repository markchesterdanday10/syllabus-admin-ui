import { User } from '../core/models';

export function testUser(changes: Partial<User> = {}): User {
  return {
    id: 'user-1',
    employeeId: '2020-0001',
    name: 'Juan Dela Cruz, MSIT',
    email: 'juan@example.com',
    department: 'wmad',
    role: 'administrator',
    createdAt: '2026-01-01T00:00:00.000Z',
    ...changes,
  };
}
