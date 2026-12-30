export interface Commit {
  hash: string;
  /** Day of the commit in UTC, such as `2026-12-30`. */
  date: string;
  subject: string;
  body: string;
  isMerge: boolean;
}

export interface PullRequest {
  number: number;
  title: string;
  url: string;
  branch: string;
  /** GitHub username, because the repository is public. */
  author: string;
  /** The commit on master that the merge ended with. */
  mergeCommit: string;
}

export interface Release {
  /** The tag, such as `v0.4.0`. */
  version: string;
  /** The tag before it, or undefined for the first version. */
  since: string | undefined;
  commits: Commit[];
  pullRequests: PullRequest[];
  repositoryUrl: string;
}

export type Section = 'Added' | 'Changed' | 'Fixed';

export interface Change {
  section: Section;
  text: string;
}
