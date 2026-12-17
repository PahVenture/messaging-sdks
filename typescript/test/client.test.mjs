import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createHash, createHmac } from 'node:crypto';
import { PahVentureMessagingClient, PahVentureApiError, verifyWebhookSignature } from '../dist/index.js';

function startMockServer(handler) {
  return new Promise((resolve) => {
    const server = http.createServer(handler);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

test('sends authenticated text message and parses typed response', async () => {
  let receivedAuth = '';
  let receivedPath = '';
  let receivedBody = null;

  const { server, baseUrl } = await startMockServer((req, res) => {
    receivedAuth = req.headers.authorization || '';
    receivedPath = req.url || '';
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      receivedBody = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message_id: 'msg_123', wamid: 'wamid.abc', conversation_id: 'conv_1', cursor_seq: 42 }));
    });
  });

  try {
    const client = new PahVentureMessagingClient({ apiKey: 'pvm_test_key', baseUrl });
    const resp = await client.messages.sendText('1234567890', '573001234567', 'Hello from TS SDK!');
    assert.equal(receivedAuth, 'Bearer pvm_test_key');
    assert.equal(receivedPath, '/v1/lines/1234567890/messages');
    assert.equal(receivedBody.type, 'text');
    assert.equal(receivedBody.text.body, 'Hello from TS SDK!');
    assert.equal(resp.wamid, 'wamid.abc');
    assert.equal(resp.cursor_seq, 42);
  } finally {
    server.close();
  }
});

test('3-step media.uploadFile prepares, uploads bytes, and finalizes', async () => {
  let uploadedBytes = Buffer.alloc(0);
  let preparedSha256 = '';
  const { server, baseUrl } = await startMockServer((req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const body = Buffer.concat(chunks);
      if (req.method === 'POST' && req.url === '/v1/media/uploads/prepare') {
        preparedSha256 = JSON.parse(body.toString('utf8')).sha256;
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          upload_id: 'upl_01',
          method: 'PUT',
          upload_url: `${baseUrl}/storage/upl_01`,
          headers: { 'Content-Type': 'image/webp' },
        }));
        return;
      }
      if (req.method === 'PUT' && req.url === '/storage/upl_01') {
        uploadedBytes = body;
        res.writeHead(200);
        res.end();
        return;
      }
      if (req.method === 'POST' && req.url === '/v1/media/uploads/upl_01/finalize') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          ok: true,
          file_id: 'fil_01',
          upload_id: 'upl_01',
          byte_len: uploadedBytes.length,
          mime_type: 'image/webp',
        }));
        return;
      }
      res.writeHead(404);
      res.end();
    });
  });

  try {
    const client = new PahVentureMessagingClient({ apiKey: 'pvm_test', baseUrl });
    const bytes = new Uint8Array([82, 73, 70, 70, 1, 2, 3, 4]);
    const res = await client.media.uploadFile(bytes, {
      fileName: 'sticker.webp',
      mimeType: 'image/webp',
      kind: 'sticker',
    });
    assert.equal(res.file_id, 'fil_01');
    assert.equal(uploadedBytes.length, 8);
    assert.equal(preparedSha256, createHash('sha256').update(bytes).digest('hex'));
  } finally {
    server.close();
  }
});

test('throws PahVentureApiError on non-2xx responses', async () => {
  const { server, baseUrl } = await startMockServer((_req, res) => {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'unauthorized', message: 'Invalid API key', request_id: 'req_99' }));
  });
  try {
    const client = new PahVentureMessagingClient({ apiKey: 'bad', baseUrl });
    await assert.rejects(
      () => client.lines.list(),
      (err) => err instanceof PahVentureApiError && err.status === 401 && err.code === 'unauthorized' && err.requestId === 'req_99',
    );
  } finally {
    server.close();
  }
});

test('requestBinary parses JSON error payload', async () => {
  const { server, baseUrl } = await startMockServer((_req, res) => {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'not_found', message: 'File missing', request_id: 'req_bin_ts' }));
  });
  try {
    const client = new PahVentureMessagingClient({ apiKey: 'pvm_test', baseUrl });
    await assert.rejects(
      () => client.media.download('fil_missing'),
      (err) => err instanceof PahVentureApiError && err.status === 404 && err.code === 'not_found' && err.message === 'File missing' && err.requestId === 'req_bin_ts',
    );
  } finally {
    server.close();
  }
});

test('verifies all 5 webhook signature formats', () => {
  const payload = JSON.stringify({ event: 'message.inbound', data: { text: 'hola' } });
  const now = 1770000000;
  const rawTestKey = Buffer.from('pvm-unit-test-signing-key', 'utf8');
  const secret = 'whsec_' + rawTestKey.toString('base64');

  // 1. pvm
  const pvmHex = createHmac('sha256', secret).update(`${now}.${payload}`).digest('hex');
  assert.equal(
    verifyWebhookSignature({
      payload,
      headers: { 'X-PVM-Signature-256': `t=${now},v1=${pvmHex}` },
      secret,
      format: 'pvm',
      nowSeconds: now + 10,
    }),
    true,
  );
  // Expired timestamp rejected
  assert.equal(
    verifyWebhookSignature({
      payload,
      headers: { 'X-PVM-Signature-256': `t=${now},v1=${pvmHex}` },
      secret,
      format: 'pvm',
      nowSeconds: now + 600,
    }),
    false,
  );

  // 2. stripe
  assert.equal(
    verifyWebhookSignature({
      payload,
      headers: { 'Stripe-Signature': `t=${now},v1=${pvmHex}` },
      secret,
      format: 'stripe',
      nowSeconds: now,
    }),
    true,
  );

  // 3. standard_webhooks
  const stdKey = Buffer.from(secret.slice(6), 'base64');
  const stdB64 = createHmac('sha256', stdKey).update(`dlv_1.${now}.${payload}`).digest('base64');
  assert.equal(
    verifyWebhookSignature({
      payload,
      headers: {
        'webhook-id': 'dlv_1',
        'webhook-timestamp': String(now),
        'webhook-signature': `v1,${stdB64}`,
      },
      secret,
      format: 'standard_webhooks',
      nowSeconds: now,
    }),
    true,
  );

  // 3b. standard_webhooks URL-safe unpadded, standard unpadded, and invalid UTF-8 fallback
  const urlSafeKey = Buffer.from([0xfb, 0xff, 0xbf, 0xfe, 0x3e, 0x7f, 0x01, 0x02, 0x03, 0x04]);
  const urlSafeSecret = 'whsec' + '_' + urlSafeKey.toString('base64url');
  const stdNoPadSecret = 'whsec' + '_' + urlSafeKey.toString('base64').replace(/=+$/, '');
  const urlB64 = createHmac('sha256', urlSafeKey).update(`dlv_2.${now}.${payload}`).digest('base64');
  const urlHeaders = { 'webhook-id': 'dlv_2', 'webhook-timestamp': String(now), 'webhook-signature': `v1,${urlB64}` };
  assert.equal(verifyWebhookSignature({ payload, headers: urlHeaders, secret: urlSafeSecret, format: 'standard_webhooks', nowSeconds: now }), true);
  assert.equal(verifyWebhookSignature({ payload, headers: urlHeaders, secret: stdNoPadSecret, format: 'standard_webhooks', nowSeconds: now }), true);

  const invalidSecret = 'whsec' + '_' + 'not!valid-base64';
  const rawB64 = createHmac('sha256', Buffer.from(invalidSecret, 'utf8')).update(`dlv_3.${now}.${payload}`).digest('base64');
  assert.equal(
    verifyWebhookSignature({
      payload,
      headers: { 'webhook-id': 'dlv_3', 'webhook-timestamp': String(now), 'webhook-signature': `v1,${rawB64}` },
      secret: invalidSecret,
      format: 'standard_webhooks',
      nowSeconds: now,
    }),
    true,
  );
  // Stripped-char base64 decoding must NOT pass for invalid secret
  const strippedKey = Buffer.from('not!valid-base64', 'base64');
  const strippedB64 = createHmac('sha256', strippedKey).update(`dlv_3.${now}.${payload}`).digest('base64');
  assert.equal(
    verifyWebhookSignature({
      payload,
      headers: { 'webhook-id': 'dlv_3', 'webhook-timestamp': String(now), 'webhook-signature': `v1,${strippedB64}` },
      secret: invalidSecret,
      format: 'standard_webhooks',
      nowSeconds: now,
    }),
    false,
  );

  // 4. github
  const ghHex = createHmac('sha256', secret).update(payload).digest('hex');
  assert.equal(
    verifyWebhookSignature({
      payload,
      headers: { 'X-Hub-Signature-256': `sha256=${ghHex}` },
      secret,
      format: 'github',
    }),
    true,
  );

  // 5. bearer
  assert.equal(
    verifyWebhookSignature({
      payload,
      headers: { Authorization: 'Bearer my_webhook_token_123' },
      secret: 'my_webhook_token_123',
      format: 'bearer',
    }),
    true,
  );
});
