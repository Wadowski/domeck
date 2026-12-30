# Workflow

This page describes how work moves from a Linear issue to a merged pull request. It applies to contributors and to agents working in this repository. [CLAUDE.md](../CLAUDE.md) holds the non-negotiables and the Definition of Done, and [CONTRIBUTING.md](../CONTRIBUTING.md) covers the DCO sign-off and the checks to run locally.

## Branches and commits

- Branch names are the Linear `gitBranchName`, for example `dwadoch/og-24-add-pr-template-issue-conventions-and-agent-workflow-doc`. Create the branch for a feature from an up-to-date `next`, and for a production fix from an up-to-date `main` (see [Branches](../CONTRIBUTING.md#branches)).
- Commit messages are an imperative summary with the issue key at the end, for example `Add PR template and workflow guide (OG-24)`. Use `git log` to match the style of recent commits.
- Every commit is signed off with `git commit -s` ([CONTRIBUTING.md](../CONTRIBUTING.md)). Check the range with `pnpm dco:check`.
- Agents never push to `main` or `next` and never force-push. Changes reach both through a pull request.

## Writing a Linear issue

Every issue has these sections, in this order. The templates in [`.github/ISSUE_TEMPLATE/`](../.github/ISSUE_TEMPLATE/) follow the same structure.

1. **Context.** Why the work matters and what it depends on.
2. **Goal.** The outcome, in one or two sentences.
3. **Scope.** The concrete deliverables.
4. **Gherkin scenarios.** The behaviour to specify, in business language. Each scenario is copied into a `.feature` file as the first commit of the change.
5. **Acceptance criteria.** Observable conditions that show the goal is met.
6. **Out of scope.** What the issue deliberately leaves out.

Blocking relations in Linear mean the blocked issue waits until its blockers are Done.

## Feature-first flow

1. Put the scenarios from the issue into `e2e/features/<module>/<name>.feature`, tagged `@wip`. Commit this on its own so the reviewer sees the behaviour before the code.
2. Implement the change and add unit and integration tests.
3. Remove `@wip` from each scenario once it passes. Scenarios that still fail stay tagged, and each one is listed in the pull request.

Changes with no user-visible behaviour, such as documentation or tooling, may skip the feature file. The pull request says so under "Feature files".

## Pull requests

- The title is the issue title followed by the Linear key, for example `Add PR template, issue conventions and agent workflow doc (OG-24)`.
- The body follows [`.github/pull_request_template.md`](../.github/pull_request_template.md). It links the issue with `Closes OG-NN`, which the Linear GitHub integration uses to attach the pull request.
- Run every gate in [pre-pr-verify](../.claude/skills/pre-pr-verify/SKILL.md) before creating the pull request, not after. The gates are `pnpm verify` (all local checks, in parallel, cached per tree), and the review agents in [.claude/agents](../.claude/agents/): `quality-reviewer` (code quality and reuse, plus basic architecture and privacy), `design-reviewer` (architecture, privacy and security) for migrations, events, access and other risky changes, and `gherkin-reviewer` when the diff has feature files. Each Blocking finding is fixed before the pull request is opened. CI runs the smoke and affected end-to-end scenarios in concurrent shards (no local e2e run); the session watches CI and fixes failures on the branch. The required checks are listed in [docs/ci.md](ci.md).
- The owner reviews every change ([CODEOWNERS](../.github/CODEOWNERS)).

### Sample pull request description

```markdown
## Linked issue

Closes OG-24

## Summary

Adds the pull request template, the bug and task issue templates, and this workflow guide.

## Decisions

Issue templates use Markdown rather than YAML forms so they read the same as this guide.

## Feature files

None (no user-visible behaviour).

## Checklist

- [x] Tests added or updated, `pnpm verify` passes locally, and integration tests are left to the CI `test` job
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm format:check` and `pnpm check:boundaries` pass
- [x] E2E scenarios are left to CI (`e2e-smoke`), or the change has no user-visible behaviour
- [x] No `@wip` tag is left on finished work
- [x] ADR written if a decision changed
- [x] Docs updated
- [x] Every commit is signed off

## Open `@wip` scenarios

None.

## How it was tested

`pnpm verify` run locally.

## Risks and privacy impact

None.
```

## Agent flow

The [linear-issue](../.claude/skills/linear-issue/SKILL.md) skill runs the whole path from a Linear issue to a merged pull request:

1. A small agent picks up the issue, creates or resumes the branch and worktree, and sizes it. The plan (written by a planning agent for a full issue) includes the rules that apply (`pnpm rules:for`). You approve it, or abandon the issue.
2. Build agents follow the plan, one slice each.
3. The main session runs `pnpm verify` and the reviewers once in parallel, has all Blocking findings fixed in one pass, and opens the pull request.
4. The session watches the pull request and has CI failures fixed. CI posts one contact sheet per screen to the issue for the feature files the pull request changes, and those are checked against the design. You reply "merge"; `pnpm wt:cleanup <branch>` removes the worktree and branch, and the issues this one blocked move to Todo once nothing else blocks them.

Rules marked `[lint]` in [.claude/rules](../.claude/rules/) are enforced by `pnpm check:rules`, which compares the lines your branch adds with whichever of `origin/main` and `origin/next` it started from. The other rules are checked by the reviewers.

## Owner steps

These steps happen in the web interfaces and cannot be set from code. The owner does them once:

- Link the Linear and GitHub integration in Linear's settings, so pull requests attach to issues and merged pull requests move issues to Done.
- Mark the required CI checks in **Settings → Branches** for `main` and `next`, as listed in [docs/ci.md](ci.md).

## Rules for agents

- Do not push to `main` or `next` and do not force-push.
- Do not change CI, branch protection or agent settings to make a change pass. Fix the cause ([CLAUDE.md](../CLAUDE.md)).
- Do not skip or weaken tests, lint rules or hooks, and do not use `--no-verify`.
