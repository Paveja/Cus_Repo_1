const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const server = require('./server');

test('GET /health returns an ok status', async () => {
  await new Promise((resolve) => server.listen(0, resolve));

  try {
    const response = await new Promise((resolve, reject) => {
      const request = http.get(`http://127.0.0.1:${server.address().port}/health`, resolve);
      request.on('error', reject);
    });

    let body = '';
    for await (const chunk of response) {
      body += chunk;
    }

    assert.equal(response.statusCode, 200);
    assert.deepEqual(JSON.parse(body), { status: 'ok' });
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});
