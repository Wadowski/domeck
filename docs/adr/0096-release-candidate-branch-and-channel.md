# 0096. A next branch, pre-releases and an opt-in release candidate channel

- **Status:** Proposed

## Context

All work merged to `main`, and every release was cut from `main`. A fix for production could not ship without also shipping the features merged since the last release, and nobody could try a feature before every installation was offered it.

## Decision

- We will keep `main` as the production branch. It takes fixes. New features merge into a `next` branch.
- We will cut stable releases, `vX.Y.Z`, from `main`, and pre-releases, `vX.Y.Z-rc.N` or `vX.Y.Z-beta.N`, from `next`. The release workflow refuses a tag on the wrong branch.
- We will mark a pre-release as a GitHub pre-release and push no `X.Y` image tag for it. `releases/latest` leaves pre-releases out, so installations that did not ask for them are not offered one, including installations that run an older updater.
- We will order versions as `beta` < `rc` < the release of the same `X.Y.Z`.
- We will let an admin choose **Get release candidates** on the Software update page. It is off by default. When it is on, the updater reads the release list from the same `api.github.com` host as [ADR 0032](0032-outbound-update-check-and-image-pull.md) and takes the highest version, stable or not. It makes the call only on the two triggers in that record.
- We will let the install script install a pre-release that the owner names in `OFFGRID_VERSION`. This does not turn the channel on.
- An updater that does not know the channel answers a check as for stable. The server refuses that answer with `UPDATER_OUTDATED` instead of showing it as a candidate check. The server sends the channel on the nightly route only to an updater that asks with `accepts=candidate`, so an older one keeps installing stable releases.
- We will require a pre-release to be at least one minor version ahead of the newest stable release, and will not take a pre-release as the stable release even if GitHub lists it as the latest.

## Consequences

- Easier: a production fix ships without unreleased features, and a feature can be tried on real installations first.
- Harder: fixes on `main` must be merged back into `next`, and `next` is merged into `main` with a merge commit so that the two histories stay joined.
- Harder: a migration or event version in a published pre-release is applied on real installations, so it counts as released and is never edited.
- Harder: downgrades are not supported. An installation that leaves the channel stays on its pre-release until a newer stable release exists.
- Harder: the updater is not replaced by an update from the app. An existing installation runs the install script once to get an updater that knows the channel.
