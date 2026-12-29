import { TestBed } from '@angular/core/testing';
import { Avatar } from './avatar';

describe('Avatar', () => {
  async function render(name: string): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(Avatar);
    fixture.componentRef.setInput('name', name);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the initials, for sighted users only', async () => {
    const avatar = await render('Juan Dela Cruz, MSIT');

    expect(avatar.textContent.trim()).toBe('JC');
    expect(avatar.getAttribute('aria-hidden')).toBe('true');
  });

  it('shows an icon when the name has no initials', async () => {
    expect((await render(' ')).querySelector('mat-icon')).not.toBeNull();
  });
});
