# VANTA — concept sportswear storefront

A single-page, responsive sportswear storefront with original vector artwork. It is a front-end concept, not an actual Nike store or a working checkout.

## Requirements

- Any modern browser
- Python 3 to serve the files locally (or any static file server)
- Node.js 18+ only to run the included unit tests

## Run

From this directory:

```sh
python3 -m http.server 3000
```

Open `http://localhost:3000`. The page has no build step, dependencies, environment variables or external asset requests.

## Test

```sh
node --test tests/*.test.cjs
node --check script.js
```

Category filters, the menu, the bag counter and the newsletter message are front-end-only. Adding a product increments a demo count; no cart, checkout, account or email subscription is stored or submitted.
