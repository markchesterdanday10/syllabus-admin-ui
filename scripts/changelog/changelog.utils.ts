import type { Change, Commit, PullRequest, Release, Section } from './changelog.types.ts';

const HEADER = `# Changelog

Every merge into \`master\`, newest first. The release workflow writes this file, and \`RELEASE.md\`
explains how. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

`;
const SECTIONS: Section[] = ['Added', 'Changed', 'Fixed'];
// The release workflow writes this message. Change both together.
const CHANGELOG_COMMIT = /^docs\(changelog\): add v\d/;

/** Puts the entry of a release on top. Entries of versions that never got their tag are replaced. */
export function addRelease(changelog: string, release: Release): string {
  const [header = '', ...entries] = (changelog || HEADER).split(/^(?=## \[)/m);
  const tagged = entries.filter((entry) => !isNewer(entry, release.since));
  return `${[header, describeRelease(release), ...tagged].join('').trimEnd()}\n`;
}

export function describeRelease(release: Release): string {
  const { version, since, repositoryUrl } = release;
  const commits = release.commits.filter(({ subject }) => !CHANGELOG_COMMIT.test(subject));
  const newest = commits.at(-1);
  if (!newest) {
    throw new Error(`${version} has no commits to describe.`);
  }

  const page = since ? `compare/${since}...${version}` : `releases/tag/${version}`;
  const changes = withoutReverted(commits)
    .filter(({ isMerge }) => !isMerge)
    .map((commit) => describeCommit(commit, repositoryUrl));

  const blocks = [
    `## [${version.slice(1)}](${repositoryUrl}/${page}) - ${newest.date}`,
    ...release.pullRequests.map((pullRequest) => describePullRequest(pullRequest, repositoryUrl)),
    ...SECTIONS.flatMap((section) => {
      const lines = changes.filter((change) => change.section === section);
      return lines.length > 0
        ? [`### ${section}`, lines.map(({ text }) => `- ${text}`).join('\n')]
        : [];
    }),
  ];
  return `${blocks.join('\n\n')}\n\n`;
}

function describePullRequest(pullRequest: PullRequest, repositoryUrl: string): string {
  const { number, title, url, branch, author, mergeCommit } = pullRequest;
  // GitHub calls an app "app/dependabot", and its page is "/apps/dependabot".
  const name = author.replace(/^app\//, '');
  const profile = new URL(name === author ? `/${name}` : `/apps/${name}`, repositoryUrl).href;
  return [
    `**Merged [#${number}](${url}):** ${escapeMarkdown(title)}\\`,
    `Branch \`${branch}\` · Commit ${linkCommit(mergeCommit, repositoryUrl)} · Author [@${name}](${profile})`,
  ].join('\n');
}

function describeCommit({ hash, subject, body }: Commit, repositoryUrl: string): Change {
  // A squash ends its message with the number of the pull request, which the entry already names.
  const message = subject.replace(/ \(#\d+\)$/, '');
  const match = /^([a-z]+)(?:\(([^)]*)\))?(!)?: (.+)$/.exec(message);
  const [, type, scope, mark, summary = message] = match ?? [];
  const isBreaking = mark !== undefined || /^BREAKING[ -]CHANGE:/m.test(body);

  return {
    section: type === 'feat' ? 'Added' : type === 'fix' ? 'Fixed' : 'Changed',
    text: [
      isBreaking ? '**Breaking:** ' : '',
      scope ? `**${escapeMarkdown(scope)}:** ` : '',
      `${escapeMarkdown(summary)} (${linkCommit(hash, repositoryUrl)})`,
    ].join(''),
  };
}

/** Leaves out each revert together with what it took back, when both are in the same release. */
function withoutReverted(commits: Commit[]): Commit[] {
  const left = new Map(commits.map((commit) => [commit.hash, commit]));
  // Newest first, so that reverting a revert brings the first commit back.
  for (const { hash, body } of commits.toReversed()) {
    const reverted = /^This reverts commit ([0-9a-f]{40,64})\b/m.exec(body)?.[1];
    if (reverted && left.has(hash) && left.delete(reverted)) {
      left.delete(hash);
    }
  }
  return [...left.values()];
}

function isNewer(entry: string, since: string | undefined): boolean {
  const version = /^## \[([^\]]+)\]/.exec(entry)?.[1] ?? '';
  return !since || version.localeCompare(since.slice(1), 'en', { numeric: true }) > 0;
}

function linkCommit(hash: string, repositoryUrl: string): string {
  return `[\`${hash.slice(0, 7)}\`](${repositoryUrl}/commit/${hash})`;
}

/** Shows a message as it was written. Text between backticks already is. */
function escapeMarkdown(text: string): string {
  return text
    .split(/(`[^`]+`)/)
    .map((part, index) => (index % 2 === 0 ? part.replace(/[\\<*_]|\](?=[([])/g, '\\$&') : part))
    .join('');
}
