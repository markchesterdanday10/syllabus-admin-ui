import { canEditSyllabus } from './syllabus-access';
import { syllabusWith, userWith } from './testing';

describe('canEditSyllabus', () => {
  const syllabus = syllabusWith();

  it.each([
    ['its author', userWith(), true],
    ['an administrator', userWith({ id: 'u1', role: 'administrator' }), true],
    ['an area chair', userWith({ id: 'u2', role: 'area-chair' }), false],
    ['another faculty member', userWith({ id: 'u9' }), false],
    ['nobody', null, false],
  ])('answers for %s', (_who, user, expected) => {
    expect(canEditSyllabus(user, syllabus)).toBe(expected);
  });
});
