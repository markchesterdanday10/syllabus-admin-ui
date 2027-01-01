import { Component, StateKey, TransferState, resource } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideClientHydration } from '@angular/platform-browser';
import { handedOver } from './handed-over';

const load = vi.fn<() => Promise<string>>();

@Component({ selector: 'app-handed-over-host', template: '{{ rows.value() }}' })
class HostComponent {
  protected readonly rows = resource({ id: handedOver('rows'), loader: () => load() });
}

describe('handedOver', () => {
  beforeEach(() => {
    load.mockReset().mockResolvedValue('from the API');
    TestBed.configureTestingModule({ providers: [provideClientHydration()] });
    TestBed.inject(TransferState).set('rows' as StateKey<string>, 'from the server');
  });

  function open() {
    const fixture = TestBed.createComponent(HostComponent);
    TestBed.tick();
    return { fixture, text: () => (fixture.nativeElement as HTMLElement).textContent };
  }

  it('starts with what the server loaded', () => {
    expect(open().text()).toBe('from the server');
    expect(load).not.toHaveBeenCalled();
  });

  it('loads for a later page, even while the app is still busy', async () => {
    open();
    const later = open();
    expect(later.text()).toBe('');
    await later.fixture.whenStable();

    expect(later.text()).toBe('from the API');
  });
});
