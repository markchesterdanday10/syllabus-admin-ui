import { Session } from '../app/core/models';
import { SESSION_COOKIE } from '../app/shared/constant/session.constant';
import { startServerMockApi } from './node';
import { setLatency } from './route';
import { SEED_IDS } from './seed';

const SESSION_URL = 'http://localhost:4200/api/auth/session';

describe('mock API on the server', () => {
  const realFetch = globalThis.fetch;
  const otherFetch = vi.fn<typeof fetch>();

  beforeEach(() => {
    otherFetch.mockReset().mockImplementation(async () => new Response('not the mock'));
    globalThis.fetch = otherFetch;
    startServerMockApi();
  });

  afterEach(() => {
    setLatency(0);
    globalThis.fetch = realFetch;
  });

  const openSession = (cookie?: string) =>
    fetch(SESSION_URL, { headers: cookie ? { Cookie: cookie } : {} });

  async function signedInId(userId: string): Promise<string> {
    const response = await openSession(`theme=dark; ${SESSION_COOKIE}=${userId}`);
    return ((await response.json()) as Session).user.id;
  }

  it('gives overlapping requests the user of their own cookie', async () => {
    // Keeps all of them open at the same time.
    setLatency(20);
    const { admin, chair, faculty } = SEED_IDS;

    const ids = await Promise.all([admin, faculty, chair, admin].map(signedInId));

    expect(ids).toEqual([admin, faculty, chair, admin]);
  });

  it('answers 401 without a cookie, also right after a request that had one', async () => {
    await signedInId(SEED_IDS.admin);

    const response = await openSession();

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({ code: 'unauthenticated' });
  });

  it('ignores the cookies of the page, which belong to nobody on a server', async () => {
    document.cookie = `${SESSION_COOKIE}=${SEED_IDS.admin}; path=/`;
    try {
      expect((await openSession()).status).toBe(401);
    } finally {
      document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0`;
    }
  });

  it('replaces fetch once, however often it starts', async () => {
    const first = globalThis.fetch;
    startServerMockApi();

    expect(globalThis.fetch).toBe(first);
    expect(await signedInId(SEED_IDS.chair)).toBe(SEED_IDS.chair);
  });

  it('takes over from the handlers of an earlier build', async () => {
    const earlier = vi.fn(async () => new Response('earlier build'));
    Object.assign(globalThis.fetch, { answer: earlier });
    expect(await (await openSession()).text()).toBe('earlier build');

    startServerMockApi();

    expect(await signedInId(SEED_IDS.chair)).toBe(SEED_IDS.chair);
    expect(earlier).toHaveBeenCalledOnce();
  });

  it('leaves requests outside /api alone', async () => {
    const init = { headers: { Accept: 'text/plain' } };

    const response = await fetch('http://localhost:4200/favicon.png', init);

    expect(await response.text()).toBe('not the mock');
    expect(otherFetch).toHaveBeenCalledExactlyOnceWith('http://localhost:4200/favicon.png', init);
  });

  it('fails an /api request that has no handler', async () => {
    await expect(fetch('http://localhost:4200/api/nope')).rejects.toThrow(
      'The mock API has no handler for GET http://localhost:4200/api/nope',
    );
    expect(otherFetch).not.toHaveBeenCalled();
  });
});
