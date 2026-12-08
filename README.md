# Move Your Way — Nike-inspired concept store

A responsive, unofficial single-page sneaker storefront. This is a **concept demo**, not affiliated with Nike, Inc. Product names, prices, inventory and checkout are fictional; checkout is deliberately unavailable.

## Requirements

- Node.js 20 or newer (tested with Node.js 22)
- npm 10 or newer

## Commands

```sh
npm ci
npm run dev       # development server at http://127.0.0.1:3000
npm run check     # JavaScript syntax check
npm test          # unit tests
npm run build     # create dist/
npm start         # serve the built site at http://127.0.0.1:3000
```

Set `PORT` to a different port if 3000 is in use. There are no required environment variables, accounts, external packages or backend services. Product images load from Unsplash and need an internet connection. The shopping bag is saved in this browser's local storage, and is not shared across devices.
