import { CdkMenu } from '@angular/cdk/menu';
import {
  ApplicationRef,
  Component,
  DOCUMENT,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBell, lucideCheckCheck } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { distinctUntilChanged, filter, fromEvent, map, merge } from 'rxjs';
import { AppNotification } from '../../core/models';
import { NotifyService } from '../../core/notify/notify.service';
import { formatDateTime } from '../../shared/format';
import { NotificationsService } from '../notifications.service';

/**
 * Looks for new notifications when the user does something, not on a timer. A timer would keep the
 * session of someone who walked away alive.
 */
@Component({
  imports: [HlmButton, HlmDropdownMenuImports, NgIcon, RouterLink],
  providers: [provideIcons({ lucideBell, lucideCheckCheck })],
  selector: 'app-notifications-menu',
  templateUrl: './notifications-menu.component.html',
})
export class NotificationsMenuComponent {
  private readonly document = inject(DOCUMENT);
  private readonly notify = inject(NotifyService);
  private readonly service = inject(NotificationsService);
  private readonly menu = viewChild(CdkMenu);
  /** Changes that the server has not confirmed yet. */
  private saving = 0;
  private latestLoad = 0;

  /** Undefined until the first answer. */
  protected readonly notifications = signal<AppNotification[] | undefined>(undefined);
  private readonly failed = signal(false);

  protected readonly formatDateTime = formatDateTime;
  protected readonly unread = computed(
    () => this.notifications()?.filter(({ read }) => !read).length ?? 0,
  );
  protected readonly label = computed(() =>
    this.unread() ? `Notifications, ${this.unread()} unread` : 'Notifications',
  );
  protected readonly emptyMessage = computed(() => {
    const notifications = this.notifications();
    if (notifications) {
      return notifications.length ? undefined : 'No notifications yet.';
    }
    return this.failed() ? 'Notifications could not be loaded.' : 'Loading notifications.';
  });

  constructor() {
    const pageChanges = inject(Router).events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(({ urlAfterRedirects }) => urlAfterRedirects.split(/[?#]/)[0]),
      // Filters and paging change only the query.
      distinctUntilChanged(),
    );
    const returnsToTab = fromEvent(this.document, 'visibilitychange').pipe(
      filter(() => this.document.visibilityState === 'visible'),
    );
    merge(pageChanges, returnsToTab)
      .pipe(takeUntilDestroyed())
      .subscribe(() => void this.load());
    // The navigation that opened the first page has already ended. Only in the browser, and after the
    // rest of the page: until the app is idle, Angular holds back the clicks made before it started.
    const app = inject(ApplicationRef);
    afterNextRender(() => void app.whenStable().then(() => this.load()));
    afterRenderEffect(() => {
      this.notifications();
      this.keepFocusInMenu();
    });
  }

  /** A failure is only shown in the menu, because the user did not ask for this. */
  protected async load(): Promise<void> {
    // The answer could still show as unread what is being marked. Marking loads again afterwards.
    if (this.saving) {
      return;
    }
    const load = ++this.latestLoad;
    try {
      const notifications = await this.service.list();
      if (load === this.latestLoad) {
        this.notifications.set(notifications);
      }
    } catch {
      this.failed.set(true);
    }
  }

  protected async markRead(notification: AppNotification): Promise<void> {
    if (!notification.read) {
      await this.save(
        ({ id }) => id === notification.id,
        () => this.service.markRead(notification.id),
      );
    }
  }

  protected async markAllRead(): Promise<void> {
    await this.save(
      () => true,
      () => this.service.markAllRead(),
    );
  }

  /** An answer can remove the item that has the focus, and a menu without the focus closes. */
  private keepFocusInMenu(): void {
    const menu = this.menu();
    if (menu && !menu.nativeElement.contains(this.document.activeElement)) {
      menu.focusFirstItem();
    }
  }

  /** Shows the change at once. Loading again afterwards corrects it if it failed. */
  private async save(
    isChanged: (notification: AppNotification) => boolean,
    request: () => Promise<void>,
  ): Promise<void> {
    this.latestLoad++;
    this.saving++;
    this.notifications.update((notifications) =>
      notifications?.map((item) => (isChanged(item) ? { ...item, read: true } : item)),
    );
    try {
      await request();
    } catch (error) {
      this.notify.apiError(error);
    } finally {
      this.saving--;
    }
    await this.load();
  }
}
