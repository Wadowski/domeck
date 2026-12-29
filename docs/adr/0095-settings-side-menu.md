# 0095. Settings has a side menu on wide screens

- **Status:** Accepted

## Context

Every settings page was a centred column, and moving between pages meant going back to the list first.

## Decision

- On screens wider than the compact breakpoint, settings and admin pages show a menu beside the page column. The column keeps its shared width.
- On those screens `/settings` shows the profile page.
- On compact screens `/settings` stays the list, and each page has a back link.

## Consequences

- Settings pages are no longer centred on their own on wide screens. The menu and the column are centred together.
