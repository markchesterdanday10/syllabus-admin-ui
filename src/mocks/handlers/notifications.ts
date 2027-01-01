import { AppNotification } from '../../app/core/models';
import { db, NotificationRecord } from '../db';
import { notFound } from '../errors';
import { json, noContent, route } from '../route';
import { toNotification } from '../serializers';
import { requireUser } from '../session';

export const notificationHandlers = [
  route('get', '/notifications', ({ sessionUserId }) => {
    const newestFirst = ownNotifications(sessionUserId).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
    return json<AppNotification[]>(newestFirst.map(toNotification));
  }),

  route('post', '/notifications/read-all', ({ sessionUserId }) => {
    for (const notification of ownNotifications(sessionUserId)) {
      notification.read = true;
    }
    return noContent();
  }),

  route('post', '/notifications/:id/read', ({ id, sessionUserId }) => {
    const notification = ownNotifications(sessionUserId).find((candidate) => candidate.id === id);
    if (!notification) {
      throw notFound('Notification');
    }
    notification.read = true;
    return noContent();
  }),
];

function ownNotifications(sessionUserId: string | undefined): NotificationRecord[] {
  const user = requireUser(sessionUserId);
  return db.notifications.filter(({ userId }) => userId === user.id);
}
