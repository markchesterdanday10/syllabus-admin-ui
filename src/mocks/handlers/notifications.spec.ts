import { AppNotification } from '../../app/core/models';
import { db } from '../db';
import { call, expectError, signInAs, useMockApi } from '../testing';

const list = async () => (await call<AppNotification[]>('GET', '/notifications')).body;

describe('notification handlers', () => {
  useMockApi();

  it("lists the user's own notifications, newest first", async () => {
    signInAs('faculty');
    const items = await list();
    const own = db.notifications.filter(({ userId }) => userId === 'user-03');
    expect(items).toHaveLength(own.length);
    const dates = items.map(({ createdAt }) => createdAt);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(items.some(({ read }) => read)).toBe(true);
    expect(items.some(({ read }) => !read)).toBe(true);
  });

  it('marks one as read', async () => {
    signInAs('faculty');
    const unread = (await list()).filter(({ read }) => !read);
    expect((await call('POST', `/notifications/${unread[0].id}/read`)).status).toBe(204);
    expect((await list()).filter(({ read }) => !read)).toHaveLength(unread.length - 1);
  });

  it("answers 404 for someone else's notification", async () => {
    signInAs('faculty');
    const other = db.notifications.find(({ userId, read }) => userId !== 'user-03' && !read);
    await expectError(call('POST', `/notifications/${other?.id}/read`), 404, 'not-found');
    expect(other?.read).toBe(false);
  });

  it("marks all of the user's own as read, and nobody else's", async () => {
    signInAs('faculty');
    expect((await call('POST', '/notifications/read-all')).status).toBe(204);
    expect((await list()).every(({ read }) => read)).toBe(true);
    expect(db.notifications.some(({ read }) => !read)).toBe(true);
  });
});
