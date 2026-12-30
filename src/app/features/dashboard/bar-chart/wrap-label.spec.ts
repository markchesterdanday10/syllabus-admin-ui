import { wrapLabel } from './wrap-label';

describe('wrapLabel', () => {
  it.each([
    ['WEB-101', ['WEB-101']],
    ['Service Management', ['Service Management']],
    ['Web and Mobile Application Development', ['Web and Mobile', 'Application', 'Development']],
    ['Wolfeschlegelsteinhausen', ['Wolfeschlegelsteinhausen']],
  ])('breaks %s between words', (label, lines) => {
    expect(wrapLabel(label)).toEqual(lines);
  });
});
