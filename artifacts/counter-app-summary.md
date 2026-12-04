# Counter App Summary

## Published artifacts

- Screenshot: [`counter-app.png`](./counter-app.png)
- Source UI: [`src/App.tsx`](../src/App.tsx)
- QA handoff: [`QA_HANDOFF.md`](../docs/QA_HANDOFF.md)

## Product summary

The Counter app is a small client-side React experience for tracking a number. It starts at zero and provides three actions:

- **Increment** adds one.
- **Decrement** subtracts one, including below zero.
- **Reset** returns the count to zero.

The current count is announced through an accessible live region. State is intentionally held in memory, so refreshing the page resets the counter.

## Screenshot details

The attached screenshot was captured from the built app at:

- Viewport: `1280 × 800`
- Initial state: count `0`
- Route: `/`
- Artifact: `artifacts/counter-app.png`

![Counter app initial state](./counter-app.png)

## Verification summary

- `npm run lint`: passed with 0 warnings and 0 errors.
- `npm run build`: passed.
- Rendered UI interaction check: passed for increment, decrement, reset, and horizontal overflow.
- Preview host request: returned HTTP 200.

For the complete test matrix and QA sign-off criteria, see [`docs/QA_HANDOFF.md`](../docs/QA_HANDOFF.md).
