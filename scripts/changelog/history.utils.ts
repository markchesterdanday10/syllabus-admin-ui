import { execFileSync } from 'node:child_process';
import type { Commit, PullRequest } from './changelog.types.ts';

/** The commits after one tag up to another point, oldest first. */
export function readCommits(since: string | undefined, to: string): Commit[] {
  const range = since ? `${since}..${to}` : to;
  // %x1f and %x1e are characters that no message contains.
  const format = '%H%x1f%P%x1f%cI%x1f%s%x1f%b%x1e';
  return run('git', 'log', '--reverse', '--topo-order', `--format=${format}`, range)
    .split('\x1e')
    .map((record) => record.trimStart().split('\x1f'))
    .filter((fields) => fields.length === 5)
    .map(([hash = '', parents = '', date = '', subject = '', body = '']) => ({
      hash,
      date: new Date(date).toISOString().slice(0, 10),
      subject,
      body,
      isMerge: parents.includes(' '),
    }));
}

/** The pull requests whose merge ended in one of the commits, oldest merge first. */
export function readPullRequests(commits: Commit[]): PullRequest[] {
  const fields = 'number,title,url,headRefName,author,mergeCommit';
  const query =
    'map({ number, title, url, branch: .headRefName, author: .author.login, mergeCommit: .mergeCommit.oid })';
  const filters = ['--state', 'merged', '--base', 'master', '--limit', '1000'];
  const merged = JSON.parse(
    run('gh', 'pr', 'list', ...filters, '--json', fields, '--jq', query),
  ) as PullRequest[];

  return commits.flatMap(({ hash }) => merged.filter(({ mergeCommit }) => mergeCommit === hash));
}

export function readRepositoryUrl(): string {
  return run('gh', 'repo', 'view', '--json', 'url', '--jq', '.url').trim();
}

function run(command: string, ...options: string[]): string {
  return execFileSync(command, options, { encoding: 'utf8', maxBuffer: 50 * 1024 * 1024 });
}
