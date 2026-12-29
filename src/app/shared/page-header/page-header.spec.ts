import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PageHeader } from './page-header';

@Component({
  imports: [PageHeader],
  selector: 'app-header-host',
  template: `
    <app-page-header heading="Edit subject" [backLink]="backLink()" backLabel="Subjects">
      <button type="button">Delete</button>
    </app-page-header>
  `,
})
class HeaderHost {
  readonly backLink = signal<string | undefined>('/subjects');
}

describe('PageHeader', () => {
  it('shows the heading, the actions and a link back when there is one', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(HeaderHost);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('h1')?.textContent).toBe('Edit subject');
    expect(element.querySelector('button')?.textContent).toBe('Delete');
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/subjects');
    expect(element.querySelector('a')?.textContent).toContain('Subjects');

    fixture.componentInstance.backLink.set(undefined);
    await fixture.whenStable();
    expect(element.querySelector('a')).toBeNull();
  });
});
