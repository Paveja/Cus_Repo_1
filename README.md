# Health-check server

A minimal Node.js server with one endpoint:

- `GET /health` returns `200` and `{ "status": "ok" }`.
- All other requests return `404`.

## Run

Requires Node.js 18 or newer.

```sh
npm start
```

The server listens on port `3000` by default. Set `PORT` to use another port.

## Test

```sh
npm test
```
