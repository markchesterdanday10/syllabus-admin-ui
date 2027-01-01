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
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  NavigationSkipped,
  NavigationStart,
  Router,
  RouterOutlet,
} from '@angular/router';
import { HlmSidebarService, HlmSidebarWrapper } from '@spartan-ng/helm/sidebar';
import { AuthService } from '../core/auth/auth.service';
import { User } from '../core/models';
import { Header } from './header/header';
import { Sidebar } from './sidebar/sidebar';

/**
 * The frame around every signed-in page. It follows spartan's block "A sidebar with a sticky header":
 * https://spartan.ng/blocks/sidebar
 */
@Component({
  imports: [CdkScrollable, Header, HlmSidebarWrapper, RouterOutlet, Sidebar],
  selector: 'app-shell',
  template: `
    @if (user(); as user) {
      <a
        class="bg-foreground text-background fixed start-2 top-2 z-10 rounded-md px-4 py-2 text-xs/relaxed font-medium not-focus:-translate-y-[200%]"
        href="#main"
        (click)="skipToMain($event)"
        >Skip to main content</a
      >
      <div hlmSidebarWrapper class="h-dvh flex-col [--header-height:--spacing(14)]">
        <app-header />
        <div class="flex min-h-0 flex-1">
          <app-sidebar [user]="user" (closed)="sidebarClosed()" />
          <!-- Only the page scrolls. The header stays in sight, and never covers the focused element.
               Focused from code only, to move screen readers and the Tab order to a new page. -->
          <main
            #main
            cdkScrollable
            class="relative min-w-0 flex-1 overflow-auto p-4 outline-none sm:p-6"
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
  private readonly sidebar = inject(HlmSidebarService);
  private focusMainAfterClosing = false;

  /**
   * Keeps the last user when the session ends, so that the page stays as it was for the moment it
   * takes to reach the login page.
   */
  protected readonly user = linkedSignal<User | null, User | null>({
    source: this.auth.user,
    computation: (user, previous) => user ?? previous?.value ?? null,
  });

  constructor() {
    // Null when the shell is part of the first page load, which should leave focus alone.
    const previousUrl = this.router.lastSuccessfulNavigation()?.finalUrl;
    let currentPath = previousUrl ? pathOf(this.router.serializeUrl(previousUrl)) : null;

    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      // Choosing the link of the current page is a skipped navigation.
      if (event instanceof NavigationStart || event instanceof NavigationSkipped) {
        this.sidebar.setOpenMobile(false);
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

  /** The focus is back on the button by now, which is right unless another page was opened. */
  protected sidebarClosed(): void {
    if (this.focusMainAfterClosing) {
      this.focusMainAfterClosing = false;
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
