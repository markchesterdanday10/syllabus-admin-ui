import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { NotificationsService } from './notifications.service';
import { notificationWith } from './test-notification';

describe('NotificationsService', () => {
  let notifications: NotificationsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    notifications = TestBed.inject(NotificationsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lists them', async () => {
    const list = notifications.list();
    http.expectOne({ method: 'GET', url: '/api/notifications' }).flush([notificationWith()]);

    expect(await list).toEqual([notificationWith()]);
  });

  it('marks one as read, whatever characters the ID has', async () => {
    const mark = notifications.markRead('a/b');
    http.expectOne({ method: 'POST', url: '/api/notifications/a%2Fb/read' }).flush(null);

    await expect(mark).resolves.toBeUndefined();
  });

  it('marks all as read', async () => {
    const mark = notifications.markAllRead();
    http.expectOne({ method: 'POST', url: '/api/notifications/read-all' }).flush(null);

    await expect(mark).resolves.toBeUndefined();
  });
});
