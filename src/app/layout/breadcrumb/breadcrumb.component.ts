import { Component, computed, inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { HlmBreadcrumbImports } from '@spartan-ng/helm/breadcrumb';
import { navItemOf } from '../nav-items';
import { Crumb } from './breadcrumb.interface';

/**
 * Where the open page is, and the way back: the link of the sidebar it belongs to, then the title of
 * its route. A route two levels below the link names the page in between with `parentTitle` in its data.
 */
@Component({
  imports: [HlmBreadcrumbImports],
  selector: 'app-breadcrumb',
  templateUrl: './breadcrumb.component.html',
})
export class BreadcrumbComponent {
  private readonly router = inject(Router);

  protected readonly crumbs = computed(() => {
    const url = this.router.lastSuccessfulNavigation()?.finalUrl;
    if (!url) {
      return undefined;
    }
    const path = this.router.serializeUrl(url).split(/[?#]/)[0];
    const section = navItemOf(path);
    const { title, data } = innermost(this.router.routerState.snapshot.root);
    const page = title ?? section?.label;
    const parents: Crumb[] = section && section.path !== path ? [section] : [];
    const parentTitle: unknown = data['parentTitle'];
    if (typeof parentTitle === 'string') {
      parents.push({ path: path.slice(0, path.lastIndexOf('/')), label: parentTitle });
    }
    return page ? { page, parents } : undefined;
  });
}

function innermost(route: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
  return route.firstChild ? innermost(route.firstChild) : route;
}
