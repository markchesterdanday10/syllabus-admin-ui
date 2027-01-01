import { DEPARTMENT_LABELS, DEPARTMENTS, ROLE_LABELS, ROLES, User } from '../../../core/models';
import { formatDate } from '../../../shared/format';
import { TableColumn, TableFilter } from '../../../shared/interface/table.interface';

export const COLUMNS: TableColumn<User>[] = [
  {
    key: 'name',
    header: 'Name',
    value: ({ name }) => name,
    sortable: true,
    link: ({ id }) => `/faculty/${id}`,
  },
  {
    key: 'employeeId',
    header: 'Employee ID',
    value: ({ employeeId }) => employeeId,
    sortable: true,
  },
  { key: 'email', header: 'Email', value: ({ email }) => email },
  {
    key: 'department',
    header: 'Department',
    value: ({ department }) => DEPARTMENT_LABELS[department],
    sortable: true,
  },
  { key: 'role', header: 'Role', value: ({ role }) => ROLE_LABELS[role], sortable: true },
  {
    key: 'createdAt',
    header: 'Date joined',
    value: ({ createdAt }) => formatDate(createdAt),
    sortable: true,
  },
];

export const DEPARTMENT_FILTER: TableFilter = {
  key: 'department',
  label: 'Department',
  options: DEPARTMENTS.map((value) => ({ value, label: DEPARTMENT_LABELS[value] })),
};
export const ROLE_FILTER: TableFilter = {
  key: 'role',
  label: 'Role',
  options: ROLES.map((value) => ({ value, label: ROLE_LABELS[value] })),
};
