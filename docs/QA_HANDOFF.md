# QA Handoff: Counter App

## Purpose

This document is the test guide for the quality engineer agent taking over validation of the React counter app.

## Scope

Test the single-page counter experience at `/`:

- The count starts at `0`.
- **Increment** increases the count by `1`.
- **Decrement** decreases the count by `1`.
- **Reset** sets the count back to `0` from any value.
- The count is held in browser memory only; refreshing the page resets it to `0`.
- No network calls, authentication, persistence, or external services are required.

## Local setup

```bash
npm install
npm run lint
npm run build
npm run preview -- --host 0.0.0.0 --port 3000
```

Open `http://localhost:3000/` after starting the preview server. The configured platform preview uses port `4273` and is defined in `.revolte/preview.json`.

## Functional test cases

| ID | Scenario | Steps | Expected result |
|---|---|---|---|
| CNT-01 | Initial state | Open `/`. | The displayed count is `0`. All three actions are visible. |
| CNT-02 | Increment once | Activate **Increment** once. | The count changes from `0` to `1`. |
| CNT-03 | Increment repeatedly | Activate **Increment** three times. | The count is `3`; no duplicate or skipped updates occur. |
| CNT-04 | Decrement once | From `0`, activate **Decrement** once. | The count is `-1`. |
| CNT-05 | Decrement repeatedly | Activate **Decrement** twice more. | The count is `-3`. |
| CNT-06 | Reset positive value | Set the count to a positive value, then activate **Reset**. | The count returns to `0`. |
| CNT-07 | Reset negative value | Set the count below `0`, then activate **Reset**. | The count returns to `0`. |
| CNT-08 | Reset at zero | Activate **Reset** while the count is `0`. | The count remains `0`; no error appears. |
| CNT-09 | Refresh behavior | Change the count, refresh the page, and wait for the page to load. | The count returns to `0`; the page remains usable. |

## Accessibility checks

- The page has one descriptive `h1` heading: `Counter`.
- Each action is a native button with an accessible name: `Increment`, `Decrement`, and `Reset`.
- Each button can be reached and activated with the keyboard.
- A visible focus indicator appears when navigating with the keyboard.
- The count update is announced through an `aria-live` region.
- The action order is logical: Decrement, Increment, Reset.
- Text and controls remain readable with browser zoom increased to 200%.
- No action depends on color alone to communicate its purpose.

Suggested keyboard flow:

1. Focus the page and press `Tab` until **Decrement** is focused.
2. Press `Enter` or `Space` and confirm the count decreases.
3. Tab to **Increment**, activate it, and confirm the count increases.
4. Tab to **Reset**, activate it, and confirm the count returns to zero.

## Responsive and visual checks

Check at minimum:

- 320px wide: no horizontal page scrolling; controls remain usable.
- 375px wide: card content has adequate spacing and no clipped text.
- 768px wide: layout remains centered and balanced.
- 1280px wide: card remains centered with the decorative background visible.

Also check hover, active, and focus-visible states for all buttons. Confirm the count remains readable for positive, zero, and negative values.

## Regression checks

Run the repository checks before sign-off:

```bash
npm run lint
npm run build
```

A successful build should produce `dist/` without TypeScript or bundling errors. The `dist/` directory is ignored by git.

## Defect reporting

Include the following in each issue:

- Test case ID, if applicable
- Browser and version
- Viewport size and zoom level
- Exact starting count and action sequence
- Expected result and actual result
- Screenshot or recording for visual issues
- Console errors, if present

## Sign-off criteria

The handoff is ready to sign off when:

- All functional test cases pass.
- Keyboard and live-region checks pass.
- The page fits at 320px without horizontal scrolling.
- `npm run lint` and `npm run build` pass.
- No console errors or unexplained visual regressions remain.
