import { TestBed } from '@angular/core/testing';
import { AvatarComponent } from './avatar.component';

describe('AvatarComponent', () => {
  async function render(name: string): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(AvatarComponent);
    fixture.componentRef.setInput('name', name);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const icon = (avatar: HTMLElement) => avatar.querySelector('[aria-hidden=true]');

  it('shows the initials, for sighted users only', async () => {
    const avatar = await render('Juan Dela Cruz, MSIT');

    expect(avatar.textContent.trim()).toBe('JC');
    expect(avatar.getAttribute('aria-hidden')).toBe('true');
    expect(icon(avatar)).toBeNull();
  });

  it('shows an icon when the name has no initials', async () => {
    expect(icon(await render(' '))).not.toBeNull();
  });
});
