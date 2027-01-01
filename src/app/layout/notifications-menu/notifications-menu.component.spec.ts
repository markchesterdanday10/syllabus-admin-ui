import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AppNotification } from '../../core/models';
import { NotifyService } from '../../core/notify/notify.service';
import { chooseMenuItem, findMenu, menuItems, nameOf, pressEscape } from '../../shared/testing';
import { NotificationsService } from '../notifications.service';
import { notificationWith } from '../test-notification';
import { NotificationsMenuComponent } from './notifications-menu.component';

@Component({ template: '' })
class Page {}

describe('NotificationsMenuComponent', () => {
  const service = {
    list: vi.fn<() => Promise<AppNotification[]>>(),
    markRead: vi.fn<(id: string) => Promise<void>>(),
    markAllRead: vi.fn<() => Promise<void>>(),
  };
  const notify = { apiError: vi.fn() };
  const read = notificationWith({ id: 'n2', syllabusId: 'x2', read: true });
  let fixture: ComponentFixture<NotificationsMenuComponent>;

  beforeEach(() => {
    vi.resetAllMocks();
    service.list.mockResolvedValue([notificationWith(), read]);
    service.markRead.mockResolvedValue();
    service.markAllRead.mockResolvedValue();
  });

  async function open(): Promise<void> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', component: Page }]),
        { provide: NotificationsService, useValue: service },
        { provide: NotifyService, useValue: notify },
      ],
    });
    // As in the app, where the header appears after the first navigation.
    await TestBed.inject(Router).navigateByUrl('/first');
    fixture = TestBed.createComponent(NotificationsMenuComponent);
    // It waits for the rest of the page first.
    await vi.waitFor(() => expect(service.list).toHaveBeenCalled());
    await fixture.whenStable();
  }

  async function goTo(url: string): Promise<void> {
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
  }

  const button = () => (fixture.nativeElement as HTMLElement).querySelector('button');
  /** The count for sighted users. The icon is hidden from screen readers too, but has no number. */
  const badge = () =>
    [...(button()?.querySelectorAll('[aria-hidden=true]') ?? [])]
      .map((hidden) => hidden.textContent.trim())
      .find((text) => /\d/.test(text));
  const links = () => [...(findMenu()?.querySelectorAll('a') ?? [])];

  async function openMenu(): Promise<void> {
    button()?.click();
    await fixture.whenStable();
  }

  it('counts the unread ones on the button', async () => {
    await open();

    expect(service.list).toHaveBeenCalledOnce();
    expect(badge()).toBe('1');
    expect(button()?.getAttribute('aria-label')).toBe('Notifications, 1 unread');
  });

  it('shows no badge when all are read, and a short one for many', async () => {
    service.list.mockResolvedValueOnce([read]);
    await open();
    expect(badge()).toBeUndefined();
    expect(button()?.getAttribute('aria-label')).toBe('Notifications');

    service.list.mockResolvedValueOnce(
      Array.from({ length: 100 }, (_, index) => notificationWith({ id: `n${index}` })),
    );
    await goTo('/second');
    expect(badge()).toBe('99+');
    expect(button()?.getAttribute('aria-label')).toBe('Notifications, 100 unread');
  });

  it('lists them with a link to the syllabus', async () => {
    await open();
    await openMenu();

    expect(findMenu()?.getAttribute('aria-label')).toBe('Notifications');
    expect(links().map((link) => link.getAttribute('href'))).toEqual([
      '/my-files/x1',
      '/my-files/x2',
    ]);
    expect(links().map((link) => nameOf(link).startsWith('Unread'))).toEqual([true, false]);
    expect(links()[0].textContent).toContain('Syllabus status: Approved');
    expect(links()[0].textContent).toContain('changed the status of "Web Fundamentals"');
  });

  it('marks the one that is opened as read', async () => {
    let confirm: () => void = () => undefined;
    service.markRead.mockReturnValue(new Promise((resolve) => (confirm = resolve)));
    await open();
    await openMenu();
    service.list.mockClear();

    links()[0].click();
    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/my-files/x1'));

    expect(service.markRead).toHaveBeenCalledExactlyOnceWith('n1');
    expect(badge()).toBeUndefined();
    // An answer from before the change would bring the badge back.
    expect(service.list).not.toHaveBeenCalled();

    confirm();
    await vi.waitFor(() => expect(service.list).toHaveBeenCalledOnce());
  });

  it('drops an answer that was on its way when one is marked', async () => {
    await open();
    await openMenu();
    let answer: (list: AppNotification[]) => void = () => undefined;
    service.list.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
    document.dispatchEvent(new Event('visibilitychange'));
    service.list.mockResolvedValue([{ ...notificationWith(), read: true }, read]);

    chooseMenuItem('Mark all as read');
    await fixture.whenStable();
    answer([notificationWith(), read]);
    await fixture.whenStable();

    expect(badge()).toBeUndefined();
  });

  it('opens one with the space bar, which a link does not do by itself', async () => {
    await open();
    await openMenu();

    links()[0].focus();
    links()[0].dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', keyCode: 32, bubbles: true, cancelable: true }),
    );
    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/my-files/x1'));

    expect(findMenu()).toBeNull();
    expect(service.markRead).toHaveBeenCalledExactlyOnceWith('n1');
  });

  it('only opens one that was read before', async () => {
    await open();
    await openMenu();
    links()[1].click();
    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/my-files/x2'));

    expect(service.markRead).not.toHaveBeenCalled();
  });

  it('marks all as read', async () => {
    await open();
    await openMenu();
    service.list.mockResolvedValue([{ ...notificationWith(), read: true }, read]);

    chooseMenuItem('Mark all as read');
    await fixture.whenStable();

    expect(service.markAllRead).toHaveBeenCalledOnce();
    expect(badge()).toBeUndefined();
    await openMenu();
    expect(menuItems().map(nameOf)).not.toContain('Mark all as read');
    expect(links()).toHaveLength(2);
  });

  it('reports a change that fails, and shows what the server has', async () => {
    const error = new Error('offline');
    service.markAllRead.mockRejectedValue(error);
    await open();
    await openMenu();

    chooseMenuItem('Mark all as read');
    await vi.waitFor(() => expect(notify.apiError).toHaveBeenCalledExactlyOnceWith(error));
    await fixture.whenStable();

    expect(badge()).toBe('1');
  });

  it('looks for new ones on another page, on returning to the tab and when opened', async () => {
    await open();
    await goTo('/other');
    service.list.mockClear();

    await goTo('/other?page=2');
    expect(service.list).not.toHaveBeenCalled();
    await goTo('/second');
    expect(service.list).toHaveBeenCalledTimes(1);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(service.list).toHaveBeenCalledTimes(2);
    await openMenu();
    expect(service.list).toHaveBeenCalledTimes(3);
  });

  it('says so when there are none, also as the name of the menu', async () => {
    service.list.mockResolvedValue([]);
    await open();
    await openMenu();

    expect(menuItems().map(nameOf)).toEqual(['No notifications yet.']);
    expect(findMenu()?.getAttribute('aria-label')).toBe('No notifications yet.');
  });

  it('closes on Escape when there are none', async () => {
    service.list.mockResolvedValue([]);
    await open();
    await openMenu();
    expect(document.activeElement).toBe(menuItems()[0]);
    // jsdom focuses a disabled button, but browsers do not.
    expect(menuItems()[0].matches(':disabled')).toBe(false);

    pressEscape();
    await fixture.whenStable();

    expect(findMenu()).toBeNull();
    expect(document.activeElement).toBe(button());
  });

  it('stays open and keeps the focus when the first list arrives', async () => {
    let answer: (list: AppNotification[]) => void = () => undefined;
    service.list.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    await open();
    await openMenu();
    expect(menuItems().map(nameOf)).toEqual(['Loading notifications.']);

    answer([notificationWith(), read]);
    await vi.waitFor(() => expect(links()).toHaveLength(2));
    // Long enough for a menu that is wrongly closing to be gone.
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(document.activeElement).toBe(menuItems()[0]);
  });

  it('only mentions a failure to load in the menu', async () => {
    service.list.mockRejectedValue(new Error('offline'));
    await open();
    await openMenu();

    expect(menuItems().map(nameOf)).toEqual(['Notifications could not be loaded.']);
    expect(notify.apiError).not.toHaveBeenCalled();
  });

  it('keeps the last list when loading again fails', async () => {
    await open();
    service.list.mockRejectedValue(new Error('offline'));
    await goTo('/second');

    expect(badge()).toBe('1');
  });
});
