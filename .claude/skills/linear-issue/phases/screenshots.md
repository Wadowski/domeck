# UI screenshots

The single source for how UI screenshots are made, posted and checked. Other files link here and do not restate it.

## CI

CI captures and posts the screenshots to the Linear issue (the `screenshots` and `linear-upload` jobs, [docs/ci.md](../../../../docs/ci.md)). Do not upload or comment them by hand. CI captures only the `@ui` scenarios of the feature files the PR changes, and posts once every other job has passed. A UI change therefore needs a changed feature file with an `@ui` scenario for every changed screen.

## Design check

For a subagent: compare what CI captured with the design. Change no code.

1. Read the UI design section of the plan file and the images in `<git-common-dir>/linear-plans/<ID>-design/`.
2. Get the screenshots CI posted for the head commit: the newest screenshot comment on the Linear issue (find the Linear tools with ToolSearch, and use the image tool to view them). If that fails, try `gh run download <run-id> -n ui-screens -D <scratchpad dir>`.
3. Compare each changed screen in light and dark, desktop and mobile: layout, spacing, tokens, typography, colours and states, and visible accessibility problems (contrast, focus, clipping, raw catalog keys). Where the plan says the implementation is the decision, match the plan. Ignore naming, text and logo differences.

```
design-report
status: matches | differs | not-verified: <reason>
screens: <each screen and whether an image was seen>
findings:
- <screen, theme, width>: <what differs> | likely in <file>
```

Report `not-verified` for any screen you did not see. Never try to capture it yourself.

## Local capture

Only when the user asks for it, never as part of the skill: `pnpm e2e:changed --screens` is the one command (see [e2e/README.md](../../../../e2e/README.md)). If it fails, report it and stop; do not substitute other captures or debug Docker.
