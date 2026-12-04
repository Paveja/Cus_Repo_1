# Counter Application Testing Summary

## Verdict

**PASS** — 6 of 6 scenarios passed during a browser-driven run against the Vite app at `http://localhost:3000/`.

## Test environment

- Application: React + TypeScript + Vite counter application
- Browser: Playwright Chromium (headless)
- Desktop viewport: 1280 × 800
- Mobile viewport: 375 × 812
- Server command: `npm run dev -- --host 0.0.0.0 --port 3000`

## Coverage

| Scenario | Result | Evidence |
| --- | --- | --- |
| Initial count is zero | PASS | `counter-initial-desktop.png` |
| Increment three times | PASS — count reached 3 | `counter-positive.jpeg`, `counter-positive.jpg` |
| Decrement below zero | PASS — count reached -2 | `counter-live-run.webm` |
| Reset from a negative value | PASS — count returned to 0 | `counter-final-desktop.png` |
| Keyboard activation with Enter | PASS — count reached 1 | `counter-live-run.webm` |
| Mobile layout at 375px | PASS — no horizontal overflow | `counter-mobile.png` |

The complete machine-readable scenario table is in [`scenarios-covered.csv`](./scenarios-covered.csv).

## Generated artifacts

- `counter-initial-desktop.png` — initial desktop state
- `counter-positive.jpeg` — count at 3 in JPEG format
- `counter-positive.jpg` — count at 3 in JPG extension format
- `counter-final-desktop.png` — final desktop state after keyboard increment
- `counter-mobile.png` — 375px viewport capture
- `counter-live-run.webm` — recorded browser interaction run
- `scenarios-covered.csv` — scenarios, expected/observed results, status, and evidence

## Additional checks

- `npm run lint` — passed
- `npm run build` — passed
- Browser console/page errors — none observed during the run
