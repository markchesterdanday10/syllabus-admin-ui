import { TestBed } from '@angular/core/testing';
import { StatusChipComponent } from './status-chip.component';

describe('StatusChipComponent', () => {
  it('names the status and uses its own pair of colors', async () => {
    const fixture = TestBed.createComponent(StatusChipComponent);
    const chip = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('status', 'needs-review');
    await fixture.whenStable();
    expect(chip.textContent).toBe('Needs review');
    expect(chip.style.color).toBe('var(--app-status-needs-review-text)');
    expect(chip.style.background).toBe('var(--app-status-needs-review-background)');

    fixture.componentRef.setInput('status', 'approved');
    await fixture.whenStable();
    expect(chip.textContent).toBe('Approved');
    expect(chip.style.color).toBe('var(--app-status-approved-text)');
  });
});
