# UI screenshots

The single source for how UI screenshots are captured, reviewed and posted. Other files link here and do not restate it.

## Capture

Capture locally to compare and review a change to `apps/main-web/` or `packages/ui/`. Every local screenshot comes from `pnpm e2e:changed --screens`. It is the only local e2e command. It runs the same scenario selection as a plain `pnpm e2e:changed` (the changed feature files, plus the `@ui` scenarios of the modules the change touches) with `E2E_SCREENSHOTS=1`, then writes `e2e/artifacts/screens/manifest.json` and builds one contact sheet per screen (`<screen>-sheet.png`: light desktop, light mobile, dark desktop, dark mobile in a 2x2 grid).

Never take screenshots any other way: no ad hoc Playwright or browser scripts, no direct `playwright test` runs, no screenshots from a dev server. If `e2e:changed --screens` fails, report the failing scenario and stop; do not substitute captures.

Scope comes from the changed files, not from a hand-written `--grep`. Run `pnpm e2e:changed --dry-run` first to see the selection and its reasons. A manifest stays good while `git diff <captured sha> HEAD -- apps/main-web packages/ui` is empty: reuse it instead of capturing again. Never run it in parallel with another stack run on the same ports.

## Design comparison (implement step)

Compare each changed screen's contact sheet with its design screenshot from the plan, in light and dark, desktop and mobile. Fix layout, spacing, tokens, typography, colours and states until they match. Where the plan says the implementation is the decision, match the plan. Ignore naming, text and logo differences.

## CI

CI posts the screenshots to the Linear issue (the `screenshots` and `linear-upload` jobs, [docs/ci.md](../../../../docs/ci.md)). Do not upload or comment them by hand. CI captures only the `@ui` scenarios of the feature files the PR changes, and posts once every other job has passed. When a UI change touches no such feature file, nothing is posted: say so, and give the local contact sheet paths.
