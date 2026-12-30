import { CdkMenu } from '@angular/cdk/menu';
import {
  Component,
  DOCUMENT,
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
import { AppNotification } from '../core/models';
import { NotifyService } from '../core/notify/notify.service';
import { formatDateTime } from '../shared/format';
import { NotificationsService } from './notifications.service';

/**
 * Looks for new notifications when the user does something, not on a timer. A timer would keep the
 * session of someone who walked away alive.
 */
@Component({
  imports: [HlmButton, HlmDropdownMenuImports, NgIcon, RouterLink],
  providers: [provideIcons({ lucideBell, lucideCheckCheck })],
  selector: 'app-notifications-menu',
  template: `
    <button
      hlmBtn
      variant="ghost"
      size="icon-lg"
      class="relative"
      type="button"
      align="end"
      [attr.aria-label]="label()"
      [hlmDropdownMenuTrigger]="menu"
      (hlmDropdownMenuOpened)="load()"
    >
      <ng-icon name="lucideBell" />
      @if (unread()) {
        <span
          class="bg-destructive text-background absolute -end-1 -top-1 min-w-4 rounded-full px-1 text-[0.625rem]/4 font-semibold"
          aria-hidden="true"
          >{{ unread() > 99 ? '99+' : unread() }}</span
        >
      }
    </button>
    <ng-template #menu>
      <hlm-dropdown-menu class="w-64 sm:w-72" [attr.aria-label]="emptyMessage() ?? 'Notifications'">
        @if (emptyMessage(); as message) {
          <!-- Not a button: a disabled one cannot take the focus, and Escape would not close the menu. -->
          <div
            hlmDropdownMenuItem
            disabled
            class="text-muted-foreground focus:text-accent-foreground data-disabled:opacity-100"
          >
            {{ message }}
          </div>
        }
        @if (unread()) {
          <button hlmDropdownMenuItem type="button" (triggered)="markAllRead()">
            <ng-icon name="lucideCheckCheck" />
            Mark all as read
          </button>
          <hlm-dropdown-menu-separator />
        }
        <!-- Low enough for the menu to fit below its button. -->
        <div class="max-h-[min(26rem,60dvh)] overflow-y-auto">
          @for (notification of notifications(); track notification.id) {
            <a
              hlmDropdownMenuItem
              class="flex-col items-start gap-0.5 py-1.5 wrap-anywhere"
              [routerLink]="['/my-files', notification.syllabusId]"
              (click)="markRead(notification)"
            >
              @if (!notification.read) {
                <span class="text-primary font-medium">Unread</span>
              }
              <span class="font-medium">{{ notification.title }}</span>
              <span>{{ notification.message }}</span>
              <span class="text-muted-foreground">{{
                formatDateTime(notification.createdAt)
              }}</span>
            </a>
          }
        </div>
      </hlm-dropdown-menu>
    </ng-template>
  `,
})
export class NotificationsMenu {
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
    // The navigation that opened the first page has already ended.
    void this.load();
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
