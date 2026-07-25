# Design QA

## Scope

- Target: Xiaomi Smart Band 9 Pro, `336×480`, synced/offline/cached states.
- User-approved visual reference: `docs/visual-qa/reference-states-0.4.3.png` (`830×626`).
- Physical before image: `docs/visual-qa/physical-before-0.4.3.jpg`.
- Implementation source: `band-app/src/pages/index/index.ux`.
- Deterministic implementation preview: `docs/visual-qa/band9pro-state-preview.html`.

## Visual contract

- Centered time at the top with a clear safe-area gap above the state pill.
- Fixed-height green, red, or amber pill for synced, offline, and cached states.
- Weekly quota is the primary value and uses the state-appropriate color.
- Reset date sits directly below the quota.
- Divider separates quota and reset information.
- Remaining reset count and expiry date fit entirely inside the 480-pixel canvas.

## Comparison evidence

- Rendered implementation: `docs/visual-qa/implementation-states-0.4.3.png` (`1400×720`; each watch is `336×480` CSS pixels).
- Same-input source/implementation comparison: `docs/visual-qa/comparison-0.4.3.png`.
- Browser console errors: none.
- Production build: passed.
- Automated layout and state tests: passed.

## Findings and resolutions

1. P1 — The physical 0.4.2 state pill entered the top clock area. Fixed by assigning explicit safe-area positions to the clock (`top: 34px`) and pill (`top: 92px`).
2. P2 — The previous flex stack could compress vertical rhythm on device. Fixed with explicit positions for quota (`top: 154px`), divider (`top: 310px`), and reset section (`top: 334px`).
3. P2 — Bottom content needed a measurable boundary. The reset section now ends at `458px`, leaving a 22-pixel bottom margin on the `480px` canvas.
4. Typography, copy, colors, and three-state semantics match the supplied reference while preserving the wider Smart Band 9 Pro geometry.

## Remaining device check

The code and deterministic preview pass visual QA. The installed RPK should still be photographed once on the physical band because the Vela device font rasterizer can differ slightly from desktop rendering.

## Final result

passed
