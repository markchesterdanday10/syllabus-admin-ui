# Releases

Every merge into `master` gets its own version tag, such as `v0.4.0`, and a GitHub release with notes.
Nobody picks the number: a workflow works it out from the commit messages.

The backend, `syllabus-admin-api`, works the same way but counts its own versions. The same number in
both repositories does not mean that they belong together.

## What the numbers mean

Versions follow [semantic versioning](https://semver.org): `MAJOR.MINOR.PATCH`.

| Part  | Goes up when                                                                                    | Example           |
| ----- | ----------------------------------------------------------------------------------------------- | ----------------- |
| Major | Something that worked before breaks, such as a removed page or a changed address people may use | `1.4.2` → `2.0.0` |
| Minor | Something is added and nothing breaks                                                           | `1.4.2` → `1.5.0` |
| Patch | Anything else, such as a fix                                                                    | `1.4.2` → `1.4.3` |

- A change that needs a newer backend than the one in use is breaking too.
- When a number goes up, the numbers to its right go back to 0.
- The numbers are not decimals: `0.10.0` comes after `0.9.0`.
- Major version 0 means that the panel is still being built and can change at any time.

## How a commit changes the version

| Commit message                                                                      | Before `1.0.0` | From `1.0.0` on |
| ----------------------------------------------------------------------------------- | -------------- | --------------- |
| Any type with `!`, such as `feat(faculty)!: ...`, or a `BREAKING CHANGE:` paragraph | Minor          | Major           |
| `feat: ...`                                                                         | Minor          | Minor           |
| Anything else, such as `fix`, `refactor`, `test`, `docs`, `ci` or a revert          | Patch          | Patch           |

One merge makes one tag, and its biggest change decides. Starting from `v0.3.1`:

| Merged commits             | New tag  | Why                                               |
| -------------------------- | -------- | ------------------------------------------------- |
| 14 `feat` and 1 `refactor` | `v0.4.0` | A `feat` is the biggest change, and counts once   |
| 2 `fix`                    | `v0.3.2` | Nothing was added                                 |
| 1 `docs`                   | `v0.3.2` | Every merge gets a tag, even without code changes |

The type of a commit is therefore more than a label. A new feature committed as `chore` gets the wrong
version.

## What the workflow does

`.github/workflows/release.yml` runs on every push to `master`, which is what a merge is:

1. It gets the newest commit of `master`, with the full history and all tags.
2. It finds the highest version tag. Without any, it creates `v0.1.0` and stops there.
3. It stops if nothing was merged since that tag, so running it again is safe.
4. It reads the messages of all commits since that tag and works out the next version.
5. It creates the tag and the GitHub release on that newest commit. GitHub writes the notes, which
   list the merged pull requests.

Why it works this way:

- **A short script instead of a release package:** the rules are few, and no outside code gets write
  access to the repository.
- **No second test run:** the rule on `master` only lets a branch in when "Lint, test and build" passed
  on it while it was up to date. The rule does not ask for "Browser tests", so check those yourself
  before merging.
- **`contents: write` only in this workflow:** creating a tag needs it. It uses the token that GitHub
  gives each run, so there is no secret to manage.
- **Always the newest commit of `master`:** GitHub does not let a workflow tag a commit whose workflow
  files differ from those on `master`, so tagging an older commit can fail.
- **One run at a time:** two runs together could pick the same number. When merges follow each other
  quickly, one tag can cover more than one of them.

## Which ways of merging work

- **Rebase** and **merge commit** keep every commit, so each message counts.
- **Squash** makes one commit, usually named after the pull request. Give the pull request the right
  type, because the types of its commits no longer count.

## What a release does not do

- It does not put the panel online.
- It does not change `version` in `package.json`, which stays `0.0.0`. The rule on `master` blocks
  direct pushes, and nothing reads that field. The tag is the version.
- It does not change `version` in `docs/openapi.yaml`. That is the version of the API contract, not of
  the panel.

## Moving to 1.0.0

The workflow never leaves major version 0 by itself. When the owner decides that the panel is stable:

```bash
gh release create v1.0.0 --target master --generate-notes
```

Later merges count on from there, and breaking changes then raise the major number.

## When something goes wrong

- **A merge got no tag:** run the failed workflow again from the Actions tab. If nobody does, the next
  merge includes its commits.
- **A version is wrong:** leave it and let the next merge continue from it. Never move, reuse or delete
  a tag, because others may already have it.
