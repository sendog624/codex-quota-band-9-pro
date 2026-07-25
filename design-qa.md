# Design QA

## Scope

- Target: Xiaomi Smart Band 9 Pro, `336×480`, synced/offline/cached states.
- Reference: `docs/visual-qa/reference-states.png` (`880×680`).
- Implementation source: `band-app/src/pages/index/index.ux`.
- Deterministic state preview: `docs/visual-qa/band9pro-state-preview.html`.

## Visual comparison

The reference image was opened and inspected at its original resolution. It establishes the following visual contract:

- dark single-screen canvas;
- centered time at the top;
- fixed-height colored status pill;
- weekly quota as the primary large number;
- reset date immediately below the quota;
- horizontal divider;
- available-reset count and expiry date at the bottom;
- cyan for synced/current data, red for offline status, and yellow for cached/warning data.

The production Vela source retains this hierarchy and these state colors. The target canvas is intentionally wider than the reference because the implementation is adapted to the Smart Band 9 Pro's `336×480` screen. Automated layout tests verify the canvas, fixed pill dimensions, typography, divider, and total non-scrolling height.

## Screenshot evidence

- Source screenshot: available at `docs/visual-qa/reference-states.png`.
- Implementation screenshot: not captured. The selected in-app browser rejected navigation to the local QA file under its URL security policy. No alternate browser or indirect browser workaround was used.

## Comparison history

1. Inspected the supplied three-state reference at original resolution.
2. Compared its hierarchy, state semantics, palette, and spacing model with the production Vela styles.
3. Built the RPK and ran the post-build layout/render tests successfully.
4. Attempted a same-state local implementation screenshot; local-file navigation was blocked by browser policy.

## Final result

blocked
