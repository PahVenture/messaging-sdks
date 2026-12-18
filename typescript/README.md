# Pah Venture Messaging — TypeScript / JavaScript SDK

Official, zero-dependency TypeScript/JavaScript client generated from the [Pah Venture Messaging OpenAPI 3.1 specification](https://messaging.pahventure.com/v1/openapi.json).

- **Zero runtime dependencies** — native `fetch` (Node 18+, Bun, Deno) + `node:crypto`
- **Full TypeScript definitions** for all REST resources and webhook payloads
- **Built-in 3-step media uploader** (`client.media.uploadFile`) with SHA-256 verification
- **Constant-time webhook signature verification** for all 5 formats (`pvm`, `stripe`, `standard_webhooks`, `github`, `bearer`)

## Installation

```bash
git clone https://github.com/PahVenture/messaging-sdks.git
cd messaging-sdks/typescript
npm install && npm run build
```

Or add it directly in a workspace / monorepo from `typescript/`.

## Quickstart

```ts
import { PahVentureMessagingClient, verifyWebhookSignature } from '@pahventure/messaging';

const client = new PahVentureMessagingClient({
  apiKey: process.env.PVM_API_KEY!, // pvm_...
});

// 1. List connected WhatsApp Business lines
const { lines } = await client.lines.list();
const phoneNumberId = lines![0].phone_number_id!;

// 2. Send a text message
const sent = await client.messages.sendText(phoneNumberId, '573001234567', 'Hello from Pah Venture Messaging!');
console.log('Sent WAMID:', sent.wamid);

// 3. Upload and send a WebP sticker or media file
import { readFileSync } from 'node:fs';
const uploaded = await client.media.uploadFile(readFileSync('./welcome.webp'), {
  fileName: 'welcome.webp',
  mimeType: 'image/webp',
  kind: 'sticker',
  phoneNumberId,
});
await client.messages.sendSticker(phoneNumberId, '573001234567', { file_id: uploaded.file_id });

// 4. Verify incoming webhook signatures
const isValid = verifyWebhookSignature({
  payload: rawBody,
  headers: req.headers,
  secret: process.env.PVM_WEBHOOK_SECRET!,
  format: 'pvm',
});
```

## Resources Included

- `client.lines` — `list()`, `getSyncState()`, `configureAutomation()`, `setDeliveryMode()`, `getDisplayNameStatus()`, `updateDisplayName()`, `getBusinessProfile()`, `updateBusinessProfile()`, `listQrCodes()`, `createQrCode()`, `deleteQrCode()`, `triggerCoexistenceSync()`
- `client.messages` — `send()`, `sendStickerCombo()`, `markRead()`
- `client.conversations` — `list()`, `listMessages()`, `searchMessages()`
- `client.contacts` — `list()`, `upsert()`, `blockUsers()`, `unblockUsers()`
- `client.media` — `list()`, `uploadFromUrl()`, `prepareUpload()`, `finalizeUpload()`, `download()`, `getSignedUrl()`
- `client.templates` — `createMediaHeaderHandle()`, `create()`, `sync()`, `delete()`, `list()`
- `client.drafts` — `list()`, `create()`, `approve()`, `reject()`
- `client.webhooks` — `list()`, `create()`, `listDeliveries()`, `listEvents()`, `update()`, `delete()`, `rotateSecret()`, `test()`
- `client.onboarding` — `listConnectSessions()`, `createConnectSession()`, `revokeConnectSession()`, `createLink()`
- `client.support` — `listTickets()`, `createTicket()`, `getTicket()`, `closeTicket()`, `addComment()`, `reopenTicket()`
- `client.workspace` — `getHealth()`, `listApiKeys()`, `createApiKey()`, `revokeApiKey()`, `createBillingCheckout()`, `toggleBillingOverages()`, `createBillingPortalSession()`, `getBillingWallet()`, `checkCompatibility()`, `getCurrentIdentity()`, `getStateEvents()`, `getStateSummary()`, `getAccountUsage()`

## Documentation

Full Developer Docs: https://messaging.pahventure.com/en/developers/
