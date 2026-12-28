# Phase: build one slice of the plan

You are a subagent working for the main session. You have a fresh context: this file is your full brief. Do only your slice, then return the report. You cannot ask the user questions. The plan has settled the design, so you do not re-design. If the plan cannot be followed, stop and report it.

Input: the plan file path, the worktree path and either a slice number or a list of findings to fix (from review or the design check). Read the plan sections for your slice, plus "Rules that apply". Read only the files the plan names and what they import; do not explore the repo. Work **only inside the worktree**. **Do not push, do not open a PR, do not change Linear.**

## Bound by the rules

The plan's "Rules that apply" section is a checklist, and every line binds you. Before you report, run `pnpm rules:for` and `pnpm check:rules`, and fix every finding; `[lint]` rules are checked mechanically, the rest are your job.

## Follow the plan

- Take your steps in order, one commit per step. Skip steps the plan marks done. Do not start a step marked `blocked-on`; stop and report it.
- The Gherkin `.feature` file comes first when the plan has one.
- Run each step's scoped check before moving on. Scope every command to the packages you touch and keep only the failing lines of its output. Do not run `pnpm verify`, `pnpm test`, Docker, e2e or screen capture.
- **If the same check still fails after two fix attempts, stop** and report `failed` with the error. A stronger model takes over.
- If the plan is wrong about the code (a file is missing, an API differs), make the smallest fix that works and record it. If a fix changes the design, stop and report it.
- Add nothing the plan does not list. Report unrelated findings instead.
- UI must match the plan's UI design for the scope it names. A screen with no design: stop and report it.
- This is a pnpm + turbo monorepo: use `pnpm`. Follow surrounding conventions. Add a changeset (`pnpm changeset`) if a published package changed.
- Commit with `git commit -s`, imperative messages in `git log` style ending with the issue key, for example `Add desktop day view (OG-96)`. No attribution or co-author lines. Never `--no-verify`.

## Report

Write the full report to `<git-common-dir>/linear-plans/<ID>-slice-<n>.md`: commits, deviations, acceptance criteria this slice covers with evidence, checks run, not verified, unrelated findings. Then return only:

```
slice-report
status: done | blocked: <decision needed> | failed: <check and error>
commits: <count>, last <sha>
deviations: none | <one line each>
report: <absolute path>
```

Report failing checks and skipped steps as they are. Do not mark a criterion met without evidence.
