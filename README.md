# Timepiece editorial concept

A responsive, independent Rolex-inspired single-page website. This is an **unofficial design concept** and is not affiliated with Rolex SA. The collection, descriptions, and imagery are illustrative; there is no purchase flow or live inventory.

## Requirements

Node.js 20 or newer. No packages or environment variables are required.

## Commands

- `npm run dev` — start the local site at http://127.0.0.1:3000
- `npm test` — run the catalog and saved-list unit tests
- `npm run check` — check JavaScript syntax
- `npm run build` — copy the deployable static site to `dist/`
- `npm start` — serve `dist/` after a build, otherwise serve the source files

Set `PORT` and `HOST` to change the local listen address. For example, `PORT=3001 npm start`.

## Notes

The page uses remote Unsplash photography, so images require an internet connection. With no connection, background colors and local font fallbacks remain available. Saved watches are stored only in your browser's local storage. No account, checkout, or backend is included.
