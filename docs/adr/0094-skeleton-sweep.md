# 0094. Skeletons sweep a highlight instead of pulsing

- **Status:** Accepted
- **Amends:** [ADR 0045](0045-motion-tokens-and-reduced-motion.md) (decision D1, the 300ms skeleton pulse)

## Context

[ADR 0045](0045-motion-tokens-and-reduced-motion.md) moved the skeleton pulse to the `slow` token, 300ms, and noted that it may prove distracting. It did: the loop reads as blinking.

## Decision

- A skeleton shows a highlight that sweeps from left to right once every 1600ms.
- We will add the duration token `skeleton` for that loop, so no literal duration is needed.
- The global reduced motion rule stops the sweep, as it did the pulse.

## Consequences

- Loading screens are calmer.
- There is a fifth duration token, used by one animation.
