import { BreakpointObserver } from '@angular/cdk/layout';
import { CdkScrollable } from '@angular/cdk/scrolling';
import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  NavigationSkipped,
  NavigationStart,
  Router,
  RouterOutlet,
} from '@angular/router';
import { HlmSheet, HlmSheetImports } from '@spartan-ng/helm/sheet';
import { map } from 'rxjs';
import { AuthService } from '../core/auth/auth.service';
import { User } from '../core/models';
import { Header } from './header';
import { Sidebar } from './sidebar';
import { FORM_FIELD_DEFAULTS } from '../shared/forms/form-field-defaults';

/** From this width the sidebar stays open beside the page. */
export const WIDE_QUERY = '(min-width: 960px)';

/** The frame around every signed-in page. */
@Component({
  imports: [CdkScrollable, Header, HlmSheetImports, RouterOutlet, Sidebar],
  providers: [FORM_FIELD_DEFAULTS],
  selector: 'app-shell',
  template: `
    @if (user(); as user) {
      <a
        class="bg-foreground text-background fixed start-2 top-2 z-10 rounded-md px-4 py-2 text-xs/relaxed font-medium not-focus:-translate-y-[200%]"
        href="#main"
        (click)="skipToMain($event)"
        >Skip to main content</a
      >
      <div class="flex h-dvh">
        @if (wide()) {
          <app-sidebar
            class="border-sidebar-border w-60 shrink-0 border-e"
            [userRole]="user.role"
          />
        } @else {
          <!-- The label is bound, because a plain attribute would name this element too. Without the
               null, the sheet would point to a title that is not there. -->
          <hlm-sheet
            side="left"
            [aria-label]="'Menu'"
            [aria-labelledby]="null"
            (closed)="sidebarClosed()"
          >
            <hlm-sheet-content
              *hlmSheetPortal
              class="data-[side=left]:w-60"
              [showCloseButton]="false"
            >
              <app-sidebar [userRole]="user.role" closable (closeMenu)="closeSidebar()" />
            </hlm-sheet-content>
          </hlm-sheet>
        }
        <!-- Only the page scrolls, so the header never covers the focused element. -->
        <div class="flex min-w-0 flex-1 flex-col">
          <app-header [user]="user" [showMenuButton]="!wide()" (openMenu)="openSidebar()" />
          <!-- Focused from code only, to move screen readers and the Tab order to a new page. -->
          <main
            #main
            cdkScrollable
            class="relative min-h-0 flex-1 overflow-auto p-4 outline-none sm:p-6"
            id="main"
            tabindex="-1"
          >
            <router-outlet />
          </main>
        </div>
      </div>
    }
  `,
})
export class Shell {
  private readonly auth = inject(AuthService);
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);
  private readonly main = viewChild<unknown, ElementRef<HTMLElement>>('main', { read: ElementRef });
  /** Holds the sidebar on narrow screens. */
  private readonly sheet = viewChild(HlmSheet);
  private focusMainAfterClosing = false;

  /**
   * Keeps the last user when the session ends, so that the page stays as it was for the moment it
   * takes to reach the login page.
   */
  protected readonly user = linkedSignal<User | null, User | null>({
    source: this.auth.user,
    computation: (user, previous) => user ?? previous?.value ?? null,
  });

  protected readonly wide = toSignal(
    inject(BreakpointObserver)
      .observe(WIDE_QUERY)
      .pipe(map(({ matches }) => matches)),
    { requireSync: true },
  );

  constructor() {
    // Null when the shell is part of the first page load, which should leave focus alone.
    const previousUrl = this.router.lastSuccessfulNavigation()?.finalUrl;
    let currentPath = previousUrl ? pathOf(this.router.serializeUrl(previousUrl)) : null;

    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      // Choosing the link of the current page is a skipped navigation.
      if (event instanceof NavigationStart || event instanceof NavigationSkipped) {
        this.closeSidebar();
      } else if (event instanceof NavigationEnd) {
        const path = pathOf(event.urlAfterRedirects);
        // Filters and paging change only the query, and must not take focus from their controls.
        if (currentPath !== null && path !== currentPath) {
          afterNextRender(() => this.startAtTop(), { injector: this.injector });
        }
        currentPath = path;
      }
    });
  }

  protected skipToMain(event: Event): void {
    // Followed as a link, "#main" would resolve against the base URL and leave the page.
    event.preventDefault();
    this.focusMain();
  }

  protected openSidebar(): void {
    this.focusMainAfterClosing = false;
    this.sheet()?.open();
  }

  protected closeSidebar(): void {
    this.sheet()?.close();
  }

  /** The focus is back on the menu button by now, which is right unless another page was opened. */
  protected sidebarClosed(): void {
    if (this.focusMainAfterClosing) {
      this.focusMain();
    }
  }

  private startAtTop(): void {
    const main = this.main()?.nativeElement;
    if (main) {
      main.scrollTop = 0;
      // The sidebar can still be closing. Until it is gone, it hides the page from screen readers.
      this.focusMainAfterClosing = main.closest('[aria-hidden=true]') !== null;
      if (!this.focusMainAfterClosing) {
        this.focusMain();
      }
    }
  }

  private focusMain(): void {
    this.main()?.nativeElement.focus({ preventScroll: true });
  }
}

function pathOf(url: string): string {
  return url.split(/[?#]/)[0];
}
