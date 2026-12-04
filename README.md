# Health server

Dependency-free Node.js server with `GET /health`.

Requires Node.js 18+.

```sh
npm start                 # listens on port 3000
PORT=8080 npm start       # use a different port
curl http://localhost:3000/health
npm test
```

Health response:

```json
{"status":"ok"}
```
