# 0090. Meals can include other meals

- **Status:** Accepted

## Context

A meal is a versioned list of ingredients and steps. Cooks often reuse a sauce, a dough or a base across several meals. Today each meal repeats those ingredients and steps, so a change to the base has to be made in every meal by hand.

A meal version can include other meals as parts. A part is a link from a meal version to another meal, with a whole number of servings of that meal per batch of the parent. A meal may have only parts. Parts can nest to any depth and any number of direct parts, so the graph of meals can hold any tree of includes, but never a loop.

## Decision

- We will let a meal version list other meals as parts (`food.meal_version_part`). A part refers to the meal, not to a version. Reads resolve the part to the meal's current version, so a parent always uses the latest version of each included meal. Pinned versions and an offered update are not part of this decision.
- The parent's own content and part list stay immutable in its version. The content of the parts is live: when an included meal is published, the parents show the new content, and their cached nutrition is recomputed in the same transaction.
- A meal can contain itself through no path. The graph "meal -> parts of its current version" stays acyclic. A publish that would add a loop is refused with `MEAL_PART_CYCLE`, also when two publishes race. Every publish first takes a row lock on the single `food.meal_link_lock` row, so two publishes cannot each add half of a loop. Serializable isolation (with retries) and advisory locks were rejected: the first retries under load, the second needs raw SQL in a module.
- There is no limit on depth, on the number of direct parts or on the size of the tree. Expansion works per distinct meal: each referenced meal is one group, and its servings are summed over every path that reaches it. Cost grows with the number of links, not with the number of paths. A meal cannot be a direct part twice; a different amount is a change of servings.
- Servings are whole servings of the included meal per batch of the parent, an integer from 1 to 1000. The default is the part's current servings. This is a bound on a value, not a nesting limit. The factor of a meal is the sum over its parents of the parent's factor times the part's servings divided by the meal's servings; the root has factor 1.
- Group and step order: depth-first, parts in the order listed, a meal after its own parts, the meal's own content last. A meal reached twice appears at its first position. A prep step's position is its index in the flattened step list.
- A calendar prep event carries at most 100 early-prep steps. The released event payload keeps its shape and sends the first 100 steps in step order; meal details show all of them. No new event version is added.
- An archived meal cannot be newly added as a part. A parent that already includes it keeps working, and a fork copies its parts.
- When an included meal is published, planned meal items from today on that have not been cooked or skipped are bumped and republished, so their early-prep events follow the new steps. This uses the existing `meal-version-published-v1` event and the existing meal plan item updated event; no calendar change is made. The refresh writes as the family editor with the lowest user id (a family member who is not view-only); a personal item is refreshed as its owner.
- Search filters for allergens and diet types include the parts of a meal.

## Consequences

- Publishing a meal that is widely included does work in proportion to the versions and planned items that include it. Nutrition is recomputed in the request transaction; planned items are refreshed in the background. All publishes are serialized by the lock row. This is acceptable for a home server.
- A parent's content changes when a part is published by another person. The same applies to nutrition of past days, as ingredient edits already do, and to planned prep events.
- Positions shift when a part's steps change. A prep event moved by hand to a position may then show another step's label.
- New read-only row-level security policies are added for the planned-item refresh. They are keyed on a value that only the refresh transaction sets and grant select only.
- The migrations are additive. Rolling back means reverting the code; the web app and server ship together because the response has a new required field.
- Versions of a meal are still immutable. A part cannot be pinned to an older version; that is a future decision if it is wanted.
