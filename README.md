# Health server

A dependency-free Node.js HTTP server with a health endpoint.

## Requirements

- Node.js 18 or newer

## Usage

```sh
npm start
```

The server listens on port `3000` by default. Set `PORT` to use another port:

```sh
PORT=8080 npm start
```

Check the health endpoint:

```sh
curl http://localhost:3000/health
```

Expected response:

```json
{"status":"ok"}
```

## Tests

```sh
npm test
```
