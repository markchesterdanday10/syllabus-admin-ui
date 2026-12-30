# Releases

Every merge into `master` gets its own version tag, such as `v0.4.0`, a GitHub release with notes, and
an entry in `CHANGELOG.md`. Nobody picks the number or writes the entry: a workflow works them out from
the commit messages.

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
2. It finds the highest version tag. Without any, the next version is `v0.1.0`.
3. It stops if nothing was merged since that tag, so running it again is safe.
4. It reads the messages of all commits since that tag and works out the next version.
5. It adds the version to `CHANGELOG.md` and commits that to `master`.
6. It creates the tag and the GitHub release on that new commit, so each version contains its own
   entry. GitHub writes the notes, which list the merged pull requests.

Why it works this way:

- **Short scripts instead of a release package:** the rules are few, and no outside code gets write
  access to the repository. `scripts/changelog/` only needs Node.js, so the workflow installs nothing.
- **No second test run:** the rule on `master` only lets a branch in when "Lint, test and build" passed
  on it while it was up to date. The rule does not ask for "Browser tests", so check those yourself
  before merging.
- **`contents: write` only in this workflow:** creating a tag needs it. The token that GitHub gives each
  run cannot push to `master`, so the changelog needs a key of its own, see below.
- **Always the newest commit of `master`:** GitHub does not let a workflow tag a commit whose workflow
  files differ from those on `master`, so tagging an older commit can fail.
- **One run at a time:** two runs together could pick the same number. When merges follow each other
  quickly, one tag can cover more than one of them.
- **`[skip ci]` in the changelog commit:** without it, that commit would start the workflow again.

## The changelog

- An entry names each merged pull request with its branch, commit and author. The author is a GitHub
  username, because the repository is public.
- Below that it lists the commits: `feat` under Added, `fix` under Fixed and everything else under
  Changed. The text is the commit message, so write messages that make sense to a reader.
- It leaves out merge commits, its own commits, and commits that were reverted in the same version.
- Do not add entries in a branch, because the workflow writes them after the merge. Correcting an older
  entry in a pull request is fine: the workflow only adds on top.
- Each merge adds one commit to `master`, so pull before starting a new branch.
- The backend, `syllabus-admin-api`, has the same files in `scripts/changelog/`. Change both together.

To see what an entry would look like, run the script and then undo it with `git restore CHANGELOG.md`.
It takes the new version and the one before it:

```bash
node scripts/changelog/changelog.ts v0.4.0 v0.3.1
```

## The key that may push to `master`

The rule on `master` refuses every direct push, except from a deploy key. The workflow has the only one:

- The public half is **Release workflow** under Settings > Deploy keys.
- The private half is the secret `RELEASE_DEPLOY_KEY` in the environment `release`, which only workflows
  on `master` can read. There is no other copy.

Whoever has the private half can change `master` without a pull request or CI. The exception counts for
every deploy key with write access, so never add another one.

If the key may have leaked, delete it under Settings > Deploy keys, which stops it at once. Then make a
new one:

```bash
ssh-keygen -t ed25519 -N '' -C 'release workflow' -f release-key
gh repo deploy-key add release-key.pub --title 'Release workflow' --allow-write
gh secret set RELEASE_DEPLOY_KEY --env release < release-key
rm release-key release-key.pub
```

## Which ways of merging work

- **Rebase** and **merge commit** keep every commit, so each message counts.
- **Squash** makes one commit, usually named after the pull request. Give the pull request the right
  type, because the types of its commits no longer count.

## What a release does not do

- It does not put the panel online.
- It does not change `version` in `package.json`, which stays `0.0.0`, because nothing reads that field.
  The tag is the version.
- It does not change `version` in `docs/openapi.yaml`. That is the version of the API contract, not of
  the panel.

## Moving to 1.0.0

The workflow never leaves major version 0 by itself. When the owner decides that the panel is stable:

```bash
gh release create v1.0.0 --target master --generate-notes
```

Later merges count on from there, and breaking changes then raise the major number. `v1.0.0` itself gets
no entry in the changelog, because nothing new was merged.

## When something goes wrong

- **A merge got no tag:** run the failed workflow again from the Actions tab. If nobody does, the next
  merge includes its commits. Both also work when the changelog already has the version.
- **The push of the changelog was refused:** if another merge landed in between, its own run covers both.
  Otherwise check the key.
- **A version is wrong:** leave it and let the next merge continue from it. Never move, reuse or delete
  a tag, because others may already have it.
