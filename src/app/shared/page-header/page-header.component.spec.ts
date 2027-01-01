import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PageHeaderComponent } from './page-header.component';

@Component({
  imports: [PageHeaderComponent],
  selector: 'app-header-host',
  template: `
    <app-page-header heading="Edit subject">
      <button type="button">Delete</button>
    </app-page-header>
  `,
})
class HeaderHost {}

describe('PageHeaderComponent', () => {
  it('shows the heading and the actions', async () => {
    const fixture = TestBed.createComponent(HeaderHost);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('h1')?.textContent).toBe('Edit subject');
    expect(element.querySelector('button')?.textContent).toBe('Delete');
  });
});
