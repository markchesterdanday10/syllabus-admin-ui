import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { BreadcrumbComponent } from './breadcrumb.component';

@Component({ template: '' })
class Page {}

describe('BreadcrumbComponent', () => {
  let fixture: ComponentFixture<BreadcrumbComponent>;

  async function render(url: string): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'subjects',
            children: [
              { path: '', title: 'Subjects', component: Page },
              { path: ':id', title: 'Subject', component: Page },
              {
                path: ':id/edit',
                title: 'Edit subject',
                data: { parentTitle: 'Subject' },
                component: Page,
              },
            ],
          },
          { path: 'faculty', component: Page },
          { path: 'faculty-news', title: 'News', component: Page },
        ]),
      ],
    });
    await TestBed.inject(Router).navigateByUrl(url);
    fixture = TestBed.createComponent(BreadcrumbComponent);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const links = (element: HTMLElement) =>
    [...element.querySelectorAll('a')].map((link) => [
      link.textContent.trim(),
      link.getAttribute('href'),
    ]);
  const current = (element: HTMLElement) =>
    [...element.querySelectorAll('[aria-current=page]')].map((page) => page.textContent.trim());

  it.each([
    ['the page of a sidebar link', '/subjects', [], 'Subjects'],
    ['a filtered page', '/subjects?search=web', [], 'Subjects'],
    ['a page below it', '/subjects/1', [['Subjects', '/subjects']], 'Subject'],
    [
      'a page further below',
      '/subjects/1/edit?from=list',
      [
        ['Subjects', '/subjects'],
        ['Subject', '/subjects/1'],
      ],
      'Edit subject',
    ],
    ['a page without a title', '/faculty', [], 'Faculty'],
    ['a page that only starts the same', '/faculty-news', [], 'News'],
  ])('shows where %s is', async (_case, url, parents, page) => {
    const element = await render(url);

    expect(links(element)).toEqual(parents);
    expect(current(element)).toEqual([page]);
  });

  it('follows the navigation', async () => {
    const element = await render('/subjects');

    await TestBed.inject(Router).navigateByUrl('/subjects/1');
    await fixture.whenStable();

    expect(current(element)).toEqual(['Subject']);
  });

  it('is a labelled navigation landmark', async () => {
    const element = await render('/subjects');

    expect(element.querySelector('nav')?.getAttribute('aria-label')).toBe('Breadcrumb');
  });
});
