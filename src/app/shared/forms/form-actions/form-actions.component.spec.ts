import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormActionsComponent } from './form-actions.component';

@Component({
  imports: [FormActionsComponent],
  selector: 'app-actions-host',
  template: `
    <form (submit)="submit($event)">
      <app-form-actions [pending]="pending()" cancelLink="/subjects">Save subject</app-form-actions>
    </form>
  `,
})
class ActionsHost {
  readonly pending = signal(false);
  readonly submitted = vi.fn();

  submit(event: Event): void {
    event.preventDefault();
    this.submitted();
  }
}

describe('FormActionsComponent', () => {
  it('submits the form it is in, shows when that is pending, and links Cancel', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ActionsHost);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const button = element.querySelector('button');
    expect(button?.textContent.trim()).toBe('Save subject');
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/subjects');

    button?.click();
    expect(fixture.componentInstance.submitted).toHaveBeenCalledOnce();

    fixture.componentInstance.pending.set(true);
    await fixture.whenStable();
    expect(button?.getAttribute('aria-disabled')).toBe('true');
  });
});
