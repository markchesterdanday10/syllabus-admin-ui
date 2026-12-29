import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Role } from '../core/models';
import { Sidebar } from './sidebar';

@Component({ template: '' })
class Page {}

describe('Sidebar', () => {
  let fixture: ComponentFixture<Sidebar>;

  async function render(role: Role, url = '/'): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: Page }])],
    });
    fixture = TestBed.createComponent(Sidebar);
    fixture.componentRef.setInput('userRole', role);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const paths = (element: HTMLElement) =>
    [...element.querySelectorAll('a')].map((link) => link.getAttribute('href'));

  const currentLinks = (element: HTMLElement) =>
    [...element.querySelectorAll('[aria-current="page"]')].map((link) => link.getAttribute('href'));

  it.each(['administrator', 'area-chair'] as const)('shows every link to %s', async (role) => {
    expect(paths(await render(role))).toEqual([
      '/dashboard',
      '/syllabi',
      '/school-years',
      '/subjects',
      '/faculty',
      '/my-files',
      '/account',
    ]);
  });

  it('shows faculty only their own pages', async () => {
    expect(paths(await render('faculty'))).toEqual(['/my-files', '/account']);
  });

  it.each([
    ['the page itself', '/syllabi'],
    ['a child page', '/syllabi/123'],
    ['a filtered page', '/syllabi?status=approved'],
  ])('marks only the current link on %s', async (_case, url) => {
    const element = await render('administrator', url);

    expect(currentLinks(element)).toEqual(['/syllabi']);
    expect(element.querySelector('a.active')?.getAttribute('href')).toBe('/syllabi');
  });

  it('moves the mark after navigating', async () => {
    const element = await render('administrator', '/syllabi');

    await TestBed.inject(Router).navigateByUrl('/subjects');
    await fixture.whenStable();

    expect(currentLinks(element)).toEqual(['/subjects']);
  });

  it('is a labelled navigation landmark', async () => {
    const element = await render('faculty');

    expect(element.querySelector('nav')?.getAttribute('aria-label')).toBe('Main');
  });
});
