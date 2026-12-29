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
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import {
  NavigationEnd,
  NavigationSkipped,
  NavigationStart,
  Router,
  RouterOutlet,
} from '@angular/router';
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
  imports: [CdkScrollable, Header, MatSidenavModule, RouterOutlet, Sidebar],
  providers: [FORM_FIELD_DEFAULTS],
  selector: 'app-shell',
  styles: `
    @use '@angular/material' as mat;

    :host {
      @include mat.sidenav-overrides(
        (
          container-width: 240px,
          container-shape: 0,
          container-divider-color: var(--mat-sys-outline-variant),
        )
      );
    }

    mat-sidenav-container {
      height: 100dvh;
    }

    mat-sidenav {
      max-width: 85vw;
    }

    /* Only the page scrolls, so the header never covers the focused element. */
    mat-sidenav-content {
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    main {
      position: relative;
      flex: 1;
      min-height: 0;
      overflow: auto;
      padding: var(--app-space-lg);
      /* Focused from code only, to move screen readers and the Tab order to a new page. */
      outline: none;
    }

    @media (max-width: 599.98px) {
      main {
        padding: var(--app-space-md);
      }
    }

    .skip-link {
      position: fixed;
      inset-block-start: var(--app-space-sm);
      inset-inline-start: var(--app-space-sm);
      z-index: 10;
      padding: var(--app-space-sm) var(--app-space-md);
      border-radius: var(--mat-sys-corner-small);
      background: var(--mat-sys-inverse-surface);
      color: var(--mat-sys-inverse-on-surface);
      font: var(--mat-sys-label-large);

      &:focus-visible {
        outline: 2px solid var(--mat-sys-primary);
        outline-offset: 2px;
      }

      &:not(:focus) {
        transform: translateY(-200%);
      }
    }
  `,
  template: `
    @if (user(); as user) {
      <a class="skip-link" href="#main" (click)="skipToMain($event)">Skip to main content</a>
      <mat-sidenav-container>
        <!-- While permanent, the drawer would still close on Escape without disableClose. -->
        <mat-sidenav
          #drawer
          [mode]="wide() ? 'side' : 'over'"
          [disableClose]="wide()"
          [opened]="wide()"
        >
          <app-sidebar [userRole]="user.role" [closable]="!wide()" (closeMenu)="drawer.close()" />
        </mat-sidenav>
        <mat-sidenav-content>
          <app-header [user]="user" [showMenuButton]="!wide()" (openMenu)="drawer.open()" />
          <main #main cdkScrollable id="main" tabindex="-1"><router-outlet /></main>
        </mat-sidenav-content>
      </mat-sidenav-container>
    }
  `,
})
export class Shell {
  private readonly auth = inject(AuthService);
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);
  private readonly drawer = viewChild(MatSidenav);
  private readonly main = viewChild<unknown, ElementRef<HTMLElement>>('main', { read: ElementRef });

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
        this.closeDrawer();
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
    this.main()?.nativeElement.focus();
  }

  private closeDrawer(): void {
    if (!this.wide()) {
      void this.drawer()?.close();
    }
  }

  private startAtTop(): void {
    const main = this.main()?.nativeElement;
    if (main) {
      main.scrollTop = 0;
      main.focus({ preventScroll: true });
    }
  }
}

function pathOf(url: string): string {
  return url.split(/[?#]/)[0];
}
