import { Component, computed, inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { HlmBreadcrumbImports } from '@spartan-ng/helm/breadcrumb';
import { navItemOf } from './nav-items';

/** Where the open page is: the link of the sidebar it belongs to, then the title of its route. */
@Component({
  imports: [HlmBreadcrumbImports],
  selector: 'app-breadcrumb',
  template: `
    @if (crumbs(); as crumbs) {
      <nav hlmBreadcrumb aria-label="Breadcrumb">
        <ol hlmBreadcrumbList>
          @if (crumbs.parent; as parent) {
            <li hlmBreadcrumbItem>
              <a hlmBreadcrumbLink [link]="parent.path">{{ parent.label }}</a>
            </li>
            <!-- Flex, or the arrow sits above the middle of the line. -->
            <li hlmBreadcrumbSeparator class="flex"></li>
          }
          <li hlmBreadcrumbItem>
            <span hlmBreadcrumbPage>{{ crumbs.page }}</span>
          </li>
        </ol>
      </nav>
    }
  `,
})
export class Breadcrumb {
  private readonly router = inject(Router);

  protected readonly crumbs = computed(() => {
    const url = this.router.lastSuccessfulNavigation()?.finalUrl;
    if (!url) {
      return undefined;
    }
    const path = this.router.serializeUrl(url).split(/[?#]/)[0];
    const section = navItemOf(path);
    const page = titleOf(this.router.routerState.snapshot.root) ?? section?.label;
    return page ? { page, parent: path === section?.path ? undefined : section } : undefined;
  });
}

/** The title of the innermost route that has one. */
function titleOf(route: ActivatedRouteSnapshot): string | undefined {
  return (route.firstChild && titleOf(route.firstChild)) ?? route.title;
}
