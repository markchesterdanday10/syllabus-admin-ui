import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { Role } from '../../core/models';
import { textOf } from '../../shared/testing';
import { testUser } from '../test-user';
import { SidebarComponent } from './sidebar.component';

@Component({ template: '' })
class Page {}

describe('SidebarComponent', () => {
  let fixture: ComponentFixture<SidebarComponent>;

  async function render(role: Role, url = '/'): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', component: Page }]),
        { provide: AuthService, useValue: {} },
      ],
    });
    fixture = TestBed.createComponent(SidebarComponent);
    fixture.componentRef.setInput('user', testUser({ role }));
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const paths = (element: HTMLElement) =>
    [...element.querySelectorAll('nav a')].map((link) => link.getAttribute('href'));

  /** The name of each list, as a screen reader announces it. */
  const groups = (element: HTMLElement) =>
    [...element.querySelectorAll('nav ul')].map((list) => {
      const label = element.querySelector(`[id="${list.getAttribute('aria-labelledby')}"]`);
      return label && textOf(label);
    });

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

  it('names its groups and leaves out an empty one', async () => {
    const element = await render('administrator');
    expect(groups(element)).toEqual(['Manage', 'Personal']);

    fixture.componentRef.setInput('user', testUser({ role: 'faculty' }));
    await fixture.whenStable();
    expect(groups(element)).toEqual(['Personal']);
  });

  it('links the name of the app to the first page', async () => {
    const home = (await render('faculty')).querySelector('a[href="/"]');

    expect(home?.textContent).toContain('Syllabus Admin');
  });

  it('shows who is signed in', async () => {
    const buttons = [...(await render('faculty')).querySelectorAll('button')].map(textOf);

    expect(buttons).toEqual([expect.stringContaining('juan@example.com')]);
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
