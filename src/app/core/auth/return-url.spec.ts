import { safeReturnUrl } from './return-url';

describe('safeReturnUrl', () => {
  it('accepts a path inside the app', () => {
    expect(safeReturnUrl('/syllabi/1?tab=comments')).toBe('/syllabi/1?tab=comments');
  });

  it.each([
    undefined,
    '',
    'syllabi',
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    'javascript:alert(1)',
    ['/a', '/b'],
  ])('rejects %j', (url: unknown) => {
    expect(safeReturnUrl(url)).toBeNull();
  });
});
