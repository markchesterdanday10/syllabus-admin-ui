import { Component, DOCUMENT, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { distinctUntilChanged, filter, fromEvent, map, merge } from 'rxjs';
import { AppNotification } from '../core/models';
import { NotifyService } from '../core/notify/notify.service';
import { formatDateTime } from '../shared/format';
import { NotificationsService } from './notifications.service';

/**
 * Looks for new notifications when the user does something, not on a timer. A timer would keep the
 * session of someone who walked away alive.
 */
@Component({
  imports: [MatButtonModule, MatIconModule, MatMenuModule, RouterLink],
  selector: 'app-notifications-menu',
  styles: `
    .trigger {
      position: relative;
      overflow: visible;
    }

    .badge {
      position: absolute;
      inset-block-start: -2px;
      inset-inline-end: -2px;
      min-width: 18px;
      padding-inline: 4px;
      border-radius: 9px;
      background: var(--mat-sys-error);
      color: var(--mat-sys-on-error);
      font: var(--mat-sys-label-small);
      line-height: 18px;
      text-align: center;
    }

    /* Low enough for the menu to fit below its button. */
    .list {
      max-height: min(420px, 60dvh);
      overflow: auto;
    }

    .notification {
      display: grid;
      gap: 2px;
      padding-block: var(--app-space-sm);
      font: var(--mat-sys-body-small);
      overflow-wrap: anywhere;
    }

    .title {
      font: var(--mat-sys-title-small);
    }

    .unread {
      color: var(--mat-sys-primary);
      font: var(--mat-sys-label-medium);
    }

    .date {
      color: var(--mat-sys-on-surface-variant);
    }
  `,
  template: `
    <button
      matIconButton
      class="trigger"
      type="button"
      [attr.aria-label]="label()"
      [matMenuTriggerFor]="menu"
      (menuOpened)="load()"
    >
      <mat-icon>notifications</mat-icon>
      @if (unread()) {
        <span class="badge" aria-hidden="true">{{ unread() > 99 ? '99+' : unread() }}</span>
      }
    </button>
    <!-- Arrow keys skip a disabled item, so its message is also the menu's name. -->
    <mat-menu #menu="matMenu" xPosition="before" [aria-label]="emptyMessage() ?? 'Notifications'">
      @if (emptyMessage(); as message) {
        <button mat-menu-item type="button" disabled>{{ message }}</button>
      }
      @if (unread()) {
        <button mat-menu-item type="button" (click)="markAllRead()">
          <mat-icon>done_all</mat-icon>
          <span>Mark all as read</span>
        </button>
      }
      <div class="list">
        @for (notification of notifications(); track notification.id) {
          <a
            mat-menu-item
            [routerLink]="['/my-files', notification.syllabusId]"
            (click)="markRead(notification)"
          >
            <span class="notification">
              @if (!notification.read) {
                <span class="unread">Unread</span>
              }
              <span class="title">{{ notification.title }}</span>
              <span>{{ notification.message }}</span>
              <span class="date">{{ formatDateTime(notification.createdAt) }}</span>
            </span>
          </a>
        }
      </div>
    </mat-menu>
  `,
})
export class NotificationsMenu {
  private readonly document = inject(DOCUMENT);
  private readonly notify = inject(NotifyService);
  private readonly service = inject(NotificationsService);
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
    // The navigation that opened the first page has already ended.
    void this.load();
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
