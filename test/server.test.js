const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { fork } = require('node:child_process');

const port = 4174;
let serverProcess;

function request(path) {
  return new Promise((resolve, reject) => {
    const request = http.get(`http://127.0.0.1:${port}${path}`, (response) => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', (chunk) => {
        body += chunk;
      });
      response.on('end', () => {
        resolve({ body, statusCode: response.statusCode });
      });
    });
    request.on('error', reject);
  });
}

test.before(async () => {
  serverProcess = fork('./server.js', {
    env: { ...process.env, PORT: String(port) },
    silent: true,
  });

  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Server startup timed out')), 2000);
    serverProcess.stdout.on('data', () => {
      clearTimeout(timeout);
      resolve();
    });
    serverProcess.on('error', reject);
  });
});

test.after(() => {
  serverProcess.kill();
});

test('GET /health returns an ok status', async () => {
  const response = await request('/health');

  assert.equal(response.statusCode, 200);
  assert.deepEqual(JSON.parse(response.body), { status: 'ok' });
});

test('unknown paths return not found', async () => {
  const response = await request('/unknown');

  assert.equal(response.statusCode, 404);
  assert.deepEqual(JSON.parse(response.body), { error: 'Not found' });
});
