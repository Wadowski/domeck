# Contributing to Offgrid

Thank you for your interest. Offgrid is **source-available** under the [Functional Source License](LICENSE) (FSL-1.1-ALv2). It is not open source. You may run, modify and redistribute it for any purpose except offering a competing commercial product or service. Two years after each release, that release becomes available under Apache-2.0. See [NOTICE](NOTICE) and [TRADEMARK.md](TRADEMARK.md).

## Before you start

- Read the [architecture decision records](docs/adr/README.md) that touch your change.
- For anything larger than a small fix, open an issue first so the approach can be agreed.
- Report security problems privately, as described in [SECURITY.md](SECURITY.md).

## Developer Certificate of Origin (DCO)

Every commit must be signed off. The sign-off certifies that you wrote the change, or otherwise have the right to submit it, under the project's license. The full text is at <https://developercertificate.org>.

Add the sign-off with the `-s` flag:

```bash
git commit -s -m "Describe the change (OG-18)"
```

This adds a trailer that names you as the author:

```text
Signed-off-by: Your Name <you@example.com>
```

The trailer must match the commit's author name and email. To fix a commit you already made, run `git commit --amend -s` (or `git rebase --signoff` for a range).

Check your branch before you open a pull request:

```bash
pnpm dco:check            # checks origin/main..HEAD
pnpm dco:check main..HEAD # or any other range
```

The check fails if any commit in the range lacks a matching sign-off.

## License headers

Every source file (`.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs`) starts with an SPDX header:

```ts
// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
```

Add headers to new files with:

```bash
pnpm license:headers        # add missing headers in place
pnpm license:headers:check  # fail if any file is missing one
```

Files that cannot hold a comment, such as JSON, Markdown and lockfiles, are covered by [REUSE.toml](REUSE.toml). If you add a new kind of file that cannot hold a header, add it to that file.

## REUSE compliance

The repository follows the [REUSE specification](https://reuse.software). To check it locally, install the `reuse` tool once:

```bash
pipx install reuse
```

Then run:

```bash
pnpm reuse:lint
```

## Secrets and dependencies

Offgrid is a public repository. Never commit real credentials, tokens or keys, including in examples. `.env.example` holds placeholders only.

Secrets are caught in three places:

1. **Pre-commit hook.** `pnpm install` installs the git hooks through [lefthook](lefthook.yml). The hook runs gitleaks on the staged changes. Install the [gitleaks](https://github.com/gitleaks/gitleaks#installing) binary first, or the hook fails with a message that says so.
2. **CI.** The `secrets` job in `.github/workflows/ci.yml` runs gitleaks on every pull request and push to `main`.
3. **History.** `.github/workflows/history-scan.yml` runs trufflehog over the full git history every week.

Rules are in [.gitleaks.toml](.gitleaks.toml). Do not allowlist a path to silence a finding. For a single known false positive, add a `gitleaks:allow` comment to that line and explain it in the commit.

Repository setting (a maintainer enables this once, since it cannot be set from code): **Settings → Code security → Secret protection → Push protection**. This blocks pushes that contain a supported secret type.

Check dependencies for known vulnerabilities with:

```bash
pnpm audit:deps
```

Dependency updates come from [Renovate](renovate.json): weekly, minor and patch updates grouped, major updates in their own pull request, and no automerge.

## Checks before you open a pull request

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test
pnpm test:scripts
pnpm license:headers:check
pnpm reuse:lint
pnpm dco:check
```

Use `pnpm format` to fix formatting. Use `pnpm changeset` when a published package changes.

## Pull requests

- Keep each pull request focused on one issue.
- Reference the Linear issue in the commit subject, for example `(OG-18)`.
- Describe what changed, why, and how you tested it.
- The owner reviews every change, as set out in [.github/CODEOWNERS](.github/CODEOWNERS).

## Branches

| Branch | Holds                                     | Takes pull requests for                             | Releases cut from it                            |
| ------ | ----------------------------------------- | --------------------------------------------------- | ----------------------------------------------- |
| `main` | What production runs                      | Fixes for production, and documentation and tooling | Stable, `vX.Y.Z`                                |
| `next` | `main` plus the features not released yet | New features                                        | Pre-releases, `vX.Y.Z-rc.N` and `vX.Y.Z-beta.N` |

- Start a feature from `next` and a production fix from `main`. Open the pull request against the branch you started from, and squash-merge it.
- After a fix lands on `main`, merge `main` into `next` through a pull request and use **Create a merge commit**. Installations on a release candidate get the fix only with the next candidate.
- To release the features, open a pull request from `next` into `main` and use **Create a merge commit**. A squash would make the same changes conflict the next time.
- A migration or event version that is part of a published pre-release is released. Never edit it; add a new one.
- A pre-release is at least one minor version ahead of the newest stable release, for example `1.3.0-rc.1` while `1.2.x` is stable, so that a fix on `main` never overtakes it. The release workflow checks this.
- Turn on **Settings → General → Require contributors to sign off on web-based commits**, so that the merge commits made on GitHub pass the DCO check.

## Cutting a release

A stable release is a `vX.Y.Z` tag on a commit of `main`. A release candidate or beta is a `vX.Y.Z-rc.N` or `vX.Y.Z-beta.N` tag on a commit of `next`. The release workflow in `.github/workflows/release.yml` does the rest. The steps below use a stable release; for a pre-release, use `next` in place of `main` and the pre-release version.

1. Make sure `main` is green and contains the change to release.
2. Change `MINIMUM_UPDATE_FROM` only when installations older than the new version cannot update through it, for example after a migration that cannot be skipped. The file holds one semver line and starts at `0.0.0`.
3. Tag the commit with a signed tag and push the tag. A GPG key or an SSH signing key is accepted. With GPG:

   ```bash
   git tag -s v1.2.3 -m "OffGrid 1.2.3"
   git push origin v1.2.3
   ```

   With an SSH key (`gpg.format=ssh`):

   ```bash
   git -c gpg.format=ssh -c user.signingkey=~/.ssh/id_ed25519.pub tag -s v1.2.3 -m "OffGrid 1.2.3"
   git push origin v1.2.3
   ```

4. The workflow refuses a stable tag that is not on `main` and a pre-release tag that is not on `next`. It also refuses it if the version is below `MINIMUM_UPDATE_FROM`, or if a release for the tag already exists. Otherwise it builds `offgrid-main-server`, `offgrid-main-web` and `offgrid-updater` for `linux/amd64` and `linux/arm64`, pushes them to `ghcr.io/<owner>/offgrid-main-server`, `ghcr.io/<owner>/offgrid-main-web` and `ghcr.io/<owner>/offgrid-updater` with the tags `1.2.3` and `1.2` (a pre-release gets only its full version, and its GitHub Release is marked as a pre-release), and creates a GitHub Release with `release-manifest.json`, `docker-compose.production.yml`, `production.env.example` and `SHA256SUMS` attached. The last three are the install script's files; `SHA256SUMS` holds their SHA-256 checksums, which the install script checks before it uses them.
5. On the first push GitHub creates the three packages as private. Set each package to public in the repository's package settings, or the updater cannot pull the images without credentials.

### Who gets a pre-release

Only an installation whose admin turned on **Get release candidates** under **Settings, Software update**, or whose owner installed it by name:

```bash
sudo OFFGRID_VERSION=1.3.0-rc.1 sh install.sh
```

Use the `install.sh` attached to the release you install. An installation set up before release candidates existed has an updater that does not know the channel: run the new `install.sh` once with `OFFGRID_VERSION` set to the version it runs. Its nightly update keeps installing stable releases until then.

The workflow never pushes a `latest` tag. Images are referenced by digest in the manifest, and the manifest is not signed yet; see [ADR 0032](docs/adr/0032-outbound-update-check-and-image-pull.md).

### Release from GitHub Actions

Instead of step 3, open the **Release** workflow in the Actions tab, choose **Run workflow** on `main` and enter the version, for example `1.2.3`, or on `next` with a version such as `1.3.0-rc.1`. The run stops unless the CI workflow passed on that commit of the branch. It then creates an annotated `v1.2.3` tag and continues as in step 4. This tag is not signed, so use step 3 when you need a signed tag.

To rehearse the release on a fork, enable Actions on the fork and push a `vX.Y.Z` tag to its `main`. Delete the fork's release and package versions afterwards. A bad release is never fixed by re-pushing its tag: delete the GitHub Release and the package version, then cut the next patch version.
