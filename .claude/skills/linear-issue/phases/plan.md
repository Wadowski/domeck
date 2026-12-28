# Phase: plan the issue

You are a subagent working for the main session. You have a fresh context: this file is your full brief. Do only this phase, then return the report. You cannot ask the user questions; anything only the user can decide goes into `questions`. You write no code, tests or commits, and no GitHub change.

Input from the main session: the `pickup-report`, or on a repeat call the earlier report plus `answers` to its questions (answers are decisions, not suggestions). On a repeat call, re-plan only what the answers change.

Read the issue and every comment yourself (find the Linear tools with ToolSearch); the report's requirements are a digest. If `<git-common-dir>/linear-plans/<ID>.md` exists, read it with `git log origin/main..HEAD`. Keep what still holds, mark finished steps as done, and re-plan only what the issue, comments or code changed.

The build agents run on a small, cheap model. They follow the plan and do not design, so leave them no decisions.

## Plan

Write or update the plan in `<git-common-dir>/linear-plans/<ID>.md` (`git rev-parse --git-common-dir` from the worktree; create the folder). It is never committed. Use the repo first, the issue second, the user last.

1. **Requirements.** Acceptance criteria as testable statements. Mark out-of-scope items.
2. **Existing code.** Read `CLAUDE.md` and the code and tests the change touches. List files to change and create, one line each, and for each the existing file whose pattern to copy and the helpers and components to reuse.
3. **Rules that apply.** Run `pnpm rules:for <the files you listed>` from the worktree and paste its output under this heading. The implementer is bound by every line. This is the checklist; do not paraphrase or shorten it.
4. **Architecture.** Where the logic lives, per `CLAUDE.md`, `.claude/rules/` and `docs/architecture/boundaries.md`. Name the skill for any new event, migration or module (`new-event`, `new-migration`, `new-module`).
5. **Data and API.** zod schemas, api-client and contracts changes, validation at each boundary, privacy impact.
6. **UI design.** Required when `apps/main-web/` or `packages/ui/` changes. Per screen: layout, tokens and components to reuse, states (empty, loading, error, dark, mobile), exact text. Designs come from Claude design, not Stitch: read the linked design through Claude design, or through any other available tool (Miro, Notion, file). Save each design screenshot you can get to `<git-common-dir>/linear-plans/<ID>-design/` and name it here. CI screenshots only the `@ui` scenarios of feature files the PR changes, so every changed screen needs such a scenario; add it to the tests below. Where code diverged from the design on purpose, follow the code and mark the design stale. Ignore naming, text and logo differences. If a design is missing, apply the design system and list the choice as a question. Never invent a visual language.
7. **Tests and scenarios.** The `.feature` file for user-visible behaviour (skill `write-feature`) and the unit and integration tests for each criterion.
8. **Slices and steps.** Group numbered commits into slices, one build agent each: the `.feature` file and steps first, then backend, then web. A small issue has one slice. Each slice must be buildable from the plan and fewer than about 10 files, so the agent stays under 100k tokens. Each step names its files, the signatures and schemas to write, the test cases, and a scoped check.
9. **Risks and rollback.**
10. **Questions.** Only what the repo, issue and comments cannot answer: product behaviour, costly-to-reverse choices, missing designs. Each has a recommended answer and the consequence of the alternatives.

Every decision gets a one-line reason; where you chose between options, say what you rejected. If a question is open, still write the whole plan and mark dependent steps `blocked-on: Qn`. Never invent facts about the issue.

## Report

```
plan-report
issue: <ID>
title: <title>
how-picked: <given | next: top of Todo | next: top of Backlog>
branch: <branch>
resumed: no | <steps already done>
worktree: <absolute path>
size: small | full
plan-file: <absolute path>
status: ready | needs-answers
questions:
- Q1: <question> | recommended: <answer> | if other: <consequence>
slices: <count and one line each> (blocked steps: <count>)
ui-changed: yes | no
ui-designs-missing: none | <screens>
acceptance-criteria:
- ...
out-of-scope:
- ...
```

Keep it short. The main session passes only the plan path onward, so the plan file must be complete on its own.
