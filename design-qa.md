# Design QA

## Scope

- Target: Xiaomi Smart Band 9 Pro, `336×480`, synced/offline/cached states.
- User-approved three-state reference: `docs/visual-qa/reference-states-0.4.3.png` (`830×626`).
- Physical 0.4.3 failure evidence: `docs/visual-qa/physical-before-0.4.4.jpg` (`1733×1848`).
- Implementation source: `band-app/src/pages/index/index.ux`.
- Deterministic implementation preview: `docs/visual-qa/band9pro-state-preview.html`.

## Evidence

- Rendered implementation: `docs/visual-qa/implementation-states-0.4.4.png` (`1400×720`; each watch is `336×480` CSS pixels).
- Same-input comparison: `docs/visual-qa/comparison-0.4.4.png`.
- Preview viewport: `1400×720`, device scale factor `1`.
- State coverage: synced, offline, and cached.
- Browser console errors: none.

The full-view comparison is sufficient for the focused reset-region check: the physical failure photograph, approved reference, and revised implementation are visible in the same comparison input, and the reset label, number, unit, and expiry are legible at that scale.

## Findings and resolutions

1. P1 — The physical 0.4.3 device rendered “可用重置” behind the large reset count. The flex stack depended on device-specific text measurement. Fixed by placing the label at `top: 0`, count row at `top: 31px`, and expiry at `top: 98px` inside the reset section.
2. P2 — The three reset layers lacked an enforceable gap contract. Added build-time assertions that the label ends before the count row and the count row ends before the expiry.
3. The earlier clock/status-pill overlap remains fixed; the 0.4.4 change does not alter the top safe-area positions.

## Required fidelity surfaces

- Fonts and typography: existing sizes and weights remain aligned with the approved reference; only layout coordinates changed.
- Spacing and layout rhythm: reset title, number row, and expiry now have explicit non-overlapping vertical positions; the screen still ends at `458px`, leaving 22 pixels at the bottom.
- Colors and tokens: synced cyan, offline red, cached amber, neutral gray, and black background remain unchanged.
- Image and asset quality: this screen contains no raster UI assets; comparison images are used only as QA evidence.
- Copy and content: “可用重置”, reset count/unit, and expiry copy are unchanged and fully visible.

## Comparison history

1. 0.4.3 physical evidence exposed a P1 overlap between the reset heading and count.
2. 0.4.4 replaced the reset-section flex stack with explicit child coordinates.
3. The revised three-state implementation was captured in the in-app Browser with zero console errors.
4. Physical failure evidence, approved visual target, and revised implementation were reviewed together in `comparison-0.4.4.png`; no actionable P0/P1/P2 issue remains in the coded preview.

## Remaining device check

Install the 0.4.4 RPK and photograph the same synced state once. Physical Vela font metrics can differ from desktop preview even when the coordinate contract is correct.

## Final result

passed
