export const ROLES = ['administrator', 'area-chair', 'faculty'] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  administrator: 'Administrator',
  'area-chair': 'Area Chair',
  faculty: 'Faculty',
};

export const DEPARTMENTS = ['wmad', 'business-analytics', 'service-management'] as const;
export type Department = (typeof DEPARTMENTS)[number];

export const DEPARTMENT_LABELS: Record<Department, string> = {
  wmad: 'Web and Mobile Application Development',
  'business-analytics': 'Business Analytics',
  'service-management': 'Service Management',
};

export interface User {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  department: Department;
  role: Role;
  createdAt: string;
}

/** The part of a user that is embedded in other records. */
export type UserSummary = Pick<User, 'id' | 'name' | 'department'>;

/** Body of `PATCH /users/:id` (administrator only). */
export type UpdateUserRequest = Partial<Pick<User, 'employeeId' | 'name' | 'department' | 'role'>>;
