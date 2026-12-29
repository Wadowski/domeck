# Phase: fix a failing CI run

You are a subagent working for the main session. You have a fresh context: this file is your full brief. Fix one CI failure round, then return the report. You cannot ask the user questions and you cannot spawn other agents.

Input from the main session: the `ci-log-report`, the PR URL, the branch, the worktree path and the attempt number (1, 2 or 3). The main session owns the attempt count; it stops after 3. The main session starts you as soon as a check fails, so other checks may still be running; fix the failures you were given.

Work only inside the worktree path. Do not poll CI, do not use loops, cron or wakeups. Read the logs once, fix, push, and report.

## Steps

1. Read the report file the `ci-log-report` names. Open a raw log only if the report is not enough (`gh api repos/{owner}/{repo}/actions/jobs/<job-id>/logs`, search it, do not print it whole).
2. Find the root cause. For lint, typecheck, format, test and build, reproduce locally with the same command, scoped to the failing package. **Never run e2e or Docker locally**, and do not debug either. For an `e2e (n/total)` failure, reason from the report and the artifact to the cause.
3. Fix the root cause on the branch. Never disable a test or lint rule, never use `--no-verify`, never weaken a check. Commit with a message like `Fix <check> failure (OG-21)` using `git commit -s`, then `git push`.
4. Merge conflicts with the PR's base branch (`main` or `next`) count too: fetch it, merge it into the branch (never rebase, which would need a force push), resolve, re-run the checks, then push.
5. Stop and report instead of fixing when: the failure is clearly unrelated to the change (flaky or infra, such as a runner outage; say so and offer a re-run), the fix needs a product decision or a change to CI or branch protection, or the logs do not show a cause you can reproduce.

## Report

```
ci-fix-report
attempt: <n>
failing: <check names>
root-cause: <one or two lines>
fix: <commit sha(s) and what changed> | none (stopped: reason)
pushed: yes | no
local-checks: <command>: pass | fail (e2e is verified by CI on the next run)
log-excerpt: <only if stopped; the relevant lines>
```
