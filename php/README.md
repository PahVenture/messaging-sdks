# Pah Venture Messaging — PHP SDK

Official, zero-dependency PHP 8.1+ client generated from the [Pah Venture Messaging OpenAPI 3.1 specification](https://messaging.pahventure.com/v1/openapi.json).

- **Zero third-party runtime dependencies** (uses native `ext-curl` and `ext-json`)
- **PSR-4 autoloading** (`PahVenture\\Messaging\\`), ready for Laravel, Symfony, or vanilla PHP
- **Built-in 3-step media uploader** (`$client->media->uploadFile(...)`) with SHA-256 verification
- **Constant-time `WebhookVerifier::verify(...)`** for all 5 signature formats (`pvm`, `stripe`, `standard_webhooks`, `github`, `bearer`)

## Installation

Add the GitHub repository in `composer.json` or install from the `php/` subdirectory:

```bash
git clone https://github.com/PahVenture/messaging-sdks.git
cd messaging-sdks/php
composer install
```

## Quickstart

```php
<?php
require __DIR__ . '/vendor/autoload.php';

use PahVenture\Messaging\PahVentureClient;
use PahVenture\Messaging\WebhookVerifier;

$client = new PahVentureClient(apiKey: getenv('PVM_API_KEY') ?: '');

// 1. List connected WhatsApp Business lines
$lines = $client->lines->list()['lines'] ?? [];
$phoneNumberId = $lines[0]['phone_number_id'];

// 2. Send a text message
$sent = $client->messages->sendText($phoneNumberId, '573001234567', 'Hello from PHP!');
echo "Sent WAMID: " . $sent['wamid'] . PHP_EOL;

// 3. Verify incoming webhook signature
$valid = WebhookVerifier::verify($rawBody, getallheaders(), getenv('PVM_WEBHOOK_SECRET') ?: '', 'pvm');
```

## Resources Included

- `$client->lines` — `list()`, `getSyncState()`, `configureAutomation()`, `setDeliveryMode()`, `getDisplayNameStatus()`, `updateDisplayName()`, `getBusinessProfile()`, `updateBusinessProfile()`, `listQrCodes()`, `createQrCode()`, `deleteQrCode()`, `triggerCoexistenceSync()`
- `$client->messages` — `send()`, `sendStickerCombo()`, `markRead()`
- `$client->conversations` — `list()`, `listMessages()`, `searchMessages()`
- `$client->contacts` — `list()`, `upsert()`, `blockUsers()`, `unblockUsers()`
- `$client->media` — `list()`, `uploadFromUrl()`, `prepareUpload()`, `finalizeUpload()`, `download()`, `getSignedUrl()`
- `$client->templates` — `createMediaHeaderHandle()`, `create()`, `sync()`, `delete()`, `list()`
- `$client->drafts` — `list()`, `create()`, `approve()`, `reject()`
- `$client->webhooks` — `list()`, `create()`, `listDeliveries()`, `listEvents()`, `update()`, `delete()`, `rotateSecret()`, `test()`
- `$client->onboarding` — `listConnectSessions()`, `createConnectSession()`, `revokeConnectSession()`, `createLink()`
- `$client->support` — `listTickets()`, `createTicket()`, `getTicket()`, `closeTicket()`, `addComment()`, `reopenTicket()`
- `$client->workspace` — `getHealth()`, `listApiKeys()`, `createApiKey()`, `revokeApiKey()`, `createBillingCheckout()`, `toggleBillingOverages()`, `createBillingPortalSession()`, `getBillingWallet()`, `checkCompatibility()`, `getCurrentIdentity()`, `getStateEvents()`, `getStateSummary()`, `getAccountUsage()`

## Documentation

Full Developer Docs: https://messaging.pahventure.com/en/developers/
