---
name: pre-pr-verify
description: Run every verification gate before opening a pull request - pnpm verify, the no-@wip rule, the review subagents and the PR template. Use before creating or marking a PR ready, or when the user asks to verify the branch before review or merge.
---

# pre-pr-verify

The Definition of Done is in [CLAUDE.md](../../../CLAUDE.md). Run this from the main session, because the reviewers are agents and subagents cannot launch agents. Do not re-run a step that already passed on the same tree.

## Steps

1. **Clean tree.** `git status --short` prints nothing and `git log --oneline <base>..HEAD` (`<base>` is `origin/next` for a feature, `origin/main` for a production fix) lists only this branch's commits. Commit first if not: the next step fingerprints the tree.

2. **Start the reviewers first, in the background.** They read only the committed diff, so they do not wait for the checks. Get the inputs once:
   - `BASE=<base>` (fetch that branch first) and `git diff --stat $BASE...HEAD`
   - `pnpm rules:for --review-only` for the changed files

   Launch these in one message with `run_in_background`, passing the base and the changed-file list:
   - `quality-reviewer` always, with the rules output and whether `design-reviewer` also runs (if not, it covers architecture and privacy too)
   - `design-reviewer` only when the diff has a migration, an event or contract change, access or auth code, a new module, or anything with secrets or outbound calls
   - `gherkin-reviewer` when the diff has `.feature` files

   They only report. Do not edit files while they run; fixes wait for step 5.

3. **Checks, while the reviewers run.** Start `pnpm verify` as a background command in the same message, keeping only the failures and the result line. It runs lint and format on the changed files, typecheck, tests, boundaries, agent config, telemetry, licence headers, DCO, `@wip` tags, `check:rules`, and `lint:features`, `check:contracts` and `build` when they apply.
   - **No local e2e, Docker or screen capture.** CI runs the scenarios and captures the screens once the PR is open ([screenshots.md](../linear-issue/phases/screenshots.md)). `ui-screenshot-reviewer` is for a capture the user asked for.
   - `pnpm check:wip-tags` (part of verify) fails on a changed feature with `@wip` that the PR body does not list. List each open `@wip` scenario in the PR body with the reason.

4. **Collect.** Wait for every background job. A failing check or a reviewer finding does not cancel the others; gather all of them.

5. **Fix in one pass.** Give all Blocking findings and failing checks together to one build subagent (`model: haiku`, [implement.md](../linear-issue/phases/implement.md), with the Sonnet fallback of [linear-issue](../linear-issue/SKILL.md#models)). Fix each Advisory finding in the same pass or keep a one-line reason for it. Then `pnpm verify` again (only failed checks re-run). Re-run a reviewer only if it reported a Blocking finding, and only on the diff of the fix commits (give it that base); skip re-review when the fixes were Advisory only or mechanical (format, rename). Stop after two rounds and report what remains.
   Verify: no Blocking finding is left.

6. **PR body.** Fill [.github/pull_request_template.md](../../../.github/pull_request_template.md): linked issue, summary, decisions, feature files, checklist, open `@wip` scenarios, how it was tested, risks and privacy impact, plus the Advisory findings kept with their reasons.

## Report (`review-summary`)

State each gate's result: `verify`, each reviewer's Blocking and Advisory outcome, and rounds used. A gate that was skipped is reported as skipped with the reason. Never report a gate as passing if it did not run.
