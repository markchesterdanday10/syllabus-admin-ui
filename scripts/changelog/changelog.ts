import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { setTimeout } from 'node:timers/promises';
import { addRelease } from './changelog.utils.ts';
import { readCommits, readPullRequests, readRepositoryUrl } from './history.utils.ts';

/**
 * Adds a version to CHANGELOG.md. The release workflow runs this, and RELEASE.md explains it:
 * `node scripts/changelog/changelog.ts <new version> [version before it] [last commit]`
 */
const FILE = 'CHANGELOG.md';
const [version = '', before, to = 'HEAD'] = process.argv.slice(2);
if (!/^v\d+\.\d+\.\d+$/.test(version)) {
  console.error('Give the new version, such as v0.4.0.');
  process.exit(1);
}

// The first version has none before it, which the workflow passes as an empty text.
const since = before === '' ? undefined : before;
const commits = readCommits(since, to);

// Right after a merge, GitHub can need a moment before it lists the pull request as merged.
let pullRequests = readPullRequests(commits);
for (let retries = 3; pullRequests.length === 0 && retries > 0; retries--) {
  await setTimeout(5000);
  pullRequests = readPullRequests(commits);
}
if (pullRequests.length === 0) {
  console.warn('No pull request was found, so the entry only lists the commits.');
}

const changelog = existsSync(FILE) ? readFileSync(FILE, 'utf8') : '';
const repositoryUrl = readRepositoryUrl();
const release = { version, since, commits, pullRequests, repositoryUrl };
writeFileSync(FILE, addRelease(changelog, release));
console.log(`${FILE} now describes ${version}.`);
