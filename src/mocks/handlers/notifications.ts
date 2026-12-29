import { AppNotification } from '../../app/core/models';
import { db, NotificationRecord } from '../db';
import { notFound } from '../errors';
import { json, noContent, route } from '../route';
import { toNotification } from '../serializers';
import { requireUser } from '../session';

export const notificationHandlers = [
  route('get', '/notifications', () => {
    const newestFirst = ownNotifications().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return json<AppNotification[]>(newestFirst.map(toNotification));
  }),

  route('post', '/notifications/read-all', () => {
    for (const notification of ownNotifications()) {
      notification.read = true;
    }
    return noContent();
  }),

  route('post', '/notifications/:id/read', ({ id }) => {
    const notification = ownNotifications().find((candidate) => candidate.id === id);
    if (!notification) {
      throw notFound('Notification');
    }
    notification.read = true;
    return noContent();
  }),
];

function ownNotifications(): NotificationRecord[] {
  const user = requireUser();
  return db.notifications.filter(({ userId }) => userId === user.id);
}
