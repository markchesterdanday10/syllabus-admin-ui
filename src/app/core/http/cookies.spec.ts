import { readCookie } from './cookies';

describe('readCookie', () => {
  it.each<[string | null, string | null]>([
    ['sid=abc', 'abc'],
    ['theme=dark; sid=a=b; XSRF-TOKEN=t', 'a=b'],
    ['my-sid=abc', null],
    ['sid=', null],
    ['', null],
    [null, null],
  ])('reads sid from %o as %o', (header, expected) => {
    expect(readCookie(header, 'sid')).toBe(expected);
  });
});
