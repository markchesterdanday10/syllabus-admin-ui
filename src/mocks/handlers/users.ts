import { DEPARTMENTS, Page, ROLES, Syllabus, UpdateUserRequest, User } from '../../app/core/models';
import { db, UserRecord } from '../db';
import { conflict, forbidden, notFound } from '../errors';
import { ListDefinition, listPage } from '../paging';
import { json, route } from '../route';
import { toSyllabus, toUser } from '../serializers';
import { requireRole } from '../session';
import { SYLLABUS_LIST } from '../syllabus-list';
import { isLastAdministrator, requireUniqueUser } from '../user-rules';
import { LIMITS, oneOf, parsePatch, text } from '../validation';

const USER_LIST: ListDefinition<User> = {
  sorts: {
    name: ({ name }) => name,
    employeeId: ({ employeeId }) => employeeId,
    department: ({ department }) => department,
    role: ({ role }) => role,
    createdAt: ({ createdAt }) => createdAt,
  },
  defaultSort: 'name',
  defaultDirection: 'asc',
  filters: {
    department: { value: ({ department }) => department, allowed: DEPARTMENTS },
    role: { value: ({ role }) => role, allowed: ROLES },
  },
  search: ({ name, email, employeeId }) => [name, email, employeeId],
};

export const userHandlers = [
  route('get', '/users', ({ query, sessionUserId }) => {
    const reader = requireRole(sessionUserId, 'administrator', 'area-chair');
    const visible = db.users.filter((user) => canRead(reader, user)).map(toUser);
    return json<Page<User>>(listPage(visible, query, USER_LIST));
  }),

  route('get', '/users/:id', ({ id, sessionUserId }) =>
    json<User>(toUser(requireReadableUser(sessionUserId, id))),
  ),

  route('get', '/users/:id/syllabi', ({ id, query, sessionUserId }) => {
    const author = requireReadableUser(sessionUserId, id);
    const syllabi = db.syllabi.filter(({ authorId }) => authorId === author.id).map(toSyllabus);
    return json<Page<Syllabus>>(listPage(syllabi, query, SYLLABUS_LIST));
  }),

  route('patch', '/users/:id', async ({ id, readBody, sessionUserId }) => {
    requireRole(sessionUserId, 'administrator');
    const user = findUser(id);
    const changes = parsePatch<UpdateUserRequest>(await readBody(), {
      employeeId: text(LIMITS.employeeId),
      name: text(LIMITS.name),
      department: oneOf(DEPARTMENTS),
      role: oneOf(ROLES),
    });
    requireUniqueUser(changes, user.id);
    if (changes.role && changes.role !== 'administrator' && isLastAdministrator(user)) {
      const message = 'The last administrator cannot be given another role.';
      throw conflict(message, { role: message });
    }
    Object.assign(user, changes);
    return json<User>(toUser(user));
  }),
];

function findUser(id: string): UserRecord {
  const user = db.users.find((candidate) => candidate.id === id);
  if (!user) {
    throw notFound('User');
  }
  return user;
}

function requireReadableUser(sessionUserId: string | undefined, id: string): UserRecord {
  const reader = requireRole(sessionUserId, 'administrator', 'area-chair');
  const user = findUser(id);
  if (!canRead(reader, user)) {
    throw forbidden();
  }
  return user;
}

function canRead(reader: User, user: User): boolean {
  return reader.role === 'administrator' || reader.department === user.department;
}
