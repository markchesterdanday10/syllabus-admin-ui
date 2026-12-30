import { describe, expect, it } from 'vitest';
import type { Commit, PullRequest, Release } from './changelog.types.ts';
import { addRelease, describeRelease } from './changelog.utils.ts';

const REPOSITORY = 'https://github.com/owner/repository';
const HASH = 'a'.repeat(40);
const OTHER_HASH = 'b'.repeat(40);
const COMMIT: Commit = {
  hash: HASH,
  date: '2026-12-30',
  subject: 'feat(subjects): add subject list',
  body: '',
  isMerge: false,
};
const PULL_REQUEST: PullRequest = {
  number: 12,
  title: 'feat: add subjects',
  url: `${REPOSITORY}/pull/12`,
  branch: 'feat/subjects',
  author: 'octocat',
  mergeCommit: HASH,
};
const RELEASE: Release = {
  version: 'v0.2.0',
  since: 'v0.1.0',
  commits: [COMMIT],
  pullRequests: [PULL_REQUEST],
  repositoryUrl: REPOSITORY,
};

describe('describeRelease', () => {
  it('names the pull request, branch, commit and author above the changes', () => {
    expect(describeRelease(RELEASE)).toBe(
      [
        `## [0.2.0](${REPOSITORY}/compare/v0.1.0...v0.2.0) - 2026-12-30`,
        '',
        `**Merged [#12](${REPOSITORY}/pull/12):** feat: add subjects\\`,
        `Branch \`feat/subjects\` · Commit [\`aaaaaaa\`](${REPOSITORY}/commit/${HASH}) · Author [@octocat](https://github.com/octocat)`,
        '',
        '### Added',
        '',
        `- **subjects:** add subject list ([\`aaaaaaa\`](${REPOSITORY}/commit/${HASH}))`,
        '',
        '',
      ].join('\n'),
    );
  });

  it('links the first version to its release, because there is nothing to compare', () => {
    expect(describeRelease({ ...RELEASE, version: 'v0.1.0', since: undefined })).toContain(
      `## [0.1.0](${REPOSITORY}/releases/tag/v0.1.0)`,
    );
  });

  it('links an app to its own page', () => {
    const pullRequests = [{ ...PULL_REQUEST, author: 'app/dependabot' }];
    expect(describeRelease({ ...RELEASE, pullRequests })).toContain(
      '[@dependabot](https://github.com/apps/dependabot)',
    );
  });

  it.each([
    ['feat: add a list', 'Added', 'add a list'],
    ['fix(auth): keep the session', 'Fixed', '**auth:** keep the session'],
    ['refactor: share a helper', 'Changed', 'share a helper'],
    ['Initial commit', 'Changed', 'Initial commit'],
    ['feat(users)!: rename a field', 'Added', '**Breaking:** **users:** rename a field'],
    ['fix: keep the session (#12)', 'Fixed', 'keep the session'],
    ['fix: close <div> and `<b>_x_</b>`', 'Fixed', 'close \\<div> and `<b>_x_</b>`'],
  ])('puts "%s" under %s', (subject, section, text) => {
    const entry = describeRelease({ ...RELEASE, commits: [{ ...COMMIT, subject }] });
    expect(entry).toContain(`### ${section}\n\n- ${text} ([`);
    expect(entry.match(/^### /gm)).toHaveLength(1);
  });

  it('marks a breaking change that only the body mentions', () => {
    const commits = [{ ...COMMIT, body: 'Why.\n\nBREAKING CHANGE: the field is gone.' }];
    expect(describeRelease({ ...RELEASE, commits })).toContain('- **Breaking:** **subjects:** add');
  });

  it('leaves out merge commits and its own commits', () => {
    const commits = [
      COMMIT,
      { ...COMMIT, hash: OTHER_HASH, subject: 'Merge pull request #12', isMerge: true },
      { ...COMMIT, hash: 'c'.repeat(40), subject: 'docs(changelog): add v0.1.0' },
    ];
    expect(describeRelease({ ...RELEASE, commits }).match(/^- /gm)).toHaveLength(1);
  });

  describe('with a revert', () => {
    const revert: Commit = {
      ...COMMIT,
      hash: OTHER_HASH,
      subject: 'Revert "feat(subjects): add subject list"',
      body: `This reverts commit ${HASH}.`,
    };

    it('leaves out both when the commit is in the same version', () => {
      const entry = describeRelease({ ...RELEASE, commits: [COMMIT, revert] });
      expect(entry).not.toContain('### ');
      expect(entry).toContain('**Merged [#12]');
    });

    it('lists the revert of an older version', () => {
      expect(describeRelease({ ...RELEASE, commits: [revert] })).toContain(
        '### Changed\n\n- Revert "feat(subjects): add subject list" ([`bbbbbbb`]',
      );
    });

    it('brings the commit back when the revert is reverted', () => {
      const again = {
        ...COMMIT,
        hash: 'c'.repeat(40),
        subject: 'Reapply "feat(subjects): add subject list"',
        body: `This reverts commit ${OTHER_HASH}.`,
      };
      const entry = describeRelease({ ...RELEASE, commits: [COMMIT, revert, again] });
      expect(entry.match(/^- .*/gm)).toEqual([
        `- **subjects:** add subject list ([\`aaaaaaa\`](${REPOSITORY}/commit/${HASH}))`,
      ]);
    });
  });
});

describe('addRelease', () => {
  const first = addRelease('', { ...RELEASE, version: 'v0.1.0', since: undefined });
  const second = addRelease(first, RELEASE);

  it('starts a file with an explanation', () => {
    expect(first).toMatch(/^# Changelog\n\nEvery merge into `master`/);
  });

  it('puts the newest version on top and keeps the older ones', () => {
    expect(second.match(/^## \[[^\]]+\]/gm)).toEqual(['## [0.2.0]', '## [0.1.0]']);
    expect(second.endsWith(first.slice(first.indexOf('## [')))).toBe(true);
  });

  it('changes nothing when it runs again', () => {
    expect(addRelease(second, RELEASE)).toBe(second);
  });

  it('replaces a version that never got its tag', () => {
    const changelog = addRelease(second, { ...RELEASE, version: 'v0.3.0' });
    expect(changelog.match(/^## \[[^\]]+\]/gm)).toEqual(['## [0.3.0]', '## [0.1.0]']);
  });

  it('knows that 0.10.0 comes after 0.9.0', () => {
    const ninth = addRelease('', { ...RELEASE, version: 'v0.9.0' });
    const tenth = addRelease(ninth, { ...RELEASE, version: 'v0.10.0', since: 'v0.9.0' });
    const eleventh = addRelease(tenth, { ...RELEASE, version: 'v0.11.0', since: 'v0.10.0' });
    expect(eleventh.match(/^## \[[^\]]+\]/gm)).toEqual([
      '## [0.11.0]',
      '## [0.10.0]',
      '## [0.9.0]',
    ]);
  });
});
