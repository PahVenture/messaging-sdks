# Pah Venture Messaging — Official SDKs

Official OpenAPI 3.1-generated client libraries for **[Pah Venture Messaging](https://messaging.pahventure.com)** (WhatsApp Business Cloud API & Business App Coexistence).

Built for developers who want a clean, idiomatic client without heavy dependencies:
- **Zero/minimal runtime dependencies** across all 5 languages
- **Full REST API coverage** (11 resource namespaces, 67 typed operations, 57 models)
- **Ergonomic helpers** (`sendText`, `sendTemplate`, `sendSticker`, `sendReaction`)
- **Automatic 3-step media uploads** (`uploadFile`: prepare → presigned PUT → finalize with SHA-256 verification)
- **Constant-time webhook signature verification** supporting all 5 formats (`pvm`, `stripe`, `standard_webhooks`, `github`, `bearer`)
- **Reusable OpenAPI generator pipeline** in [`scripts/`](./scripts/) ready for any CI/CD workflow

## Supported Languages

| Language | Package / Module | Directory | Runtime Dependencies |
| --- | --- | --- | --- |
| **TypeScript / JavaScript** | `@pahventure/messaging` | [`typescript/`](./typescript/) | Zero (Node 18+ `fetch` & `node:crypto`) |
| **Python** | `pahventure-messaging` | [`python/`](./python/) | Zero (Python 3.9+ stdlib) |
| **Go** | `github.com/PahVenture/messaging-sdks/go` | [`go/`](./go/) | Zero (Go 1.21+ stdlib) |
| **Java** | `com.pahventure:messaging-sdk` | [`java/`](./java/) | Java 17 `HttpClient` + Jackson |
| **PHP** | `pahventure/messaging` | [`php/`](./php/) | Zero third-party (`ext-curl`, `ext-json`) |

## 30-Second Quickstarts

### TypeScript / Node.js

```ts
import { PahVentureMessagingClient, verifyWebhookSignature } from '@pahventure/messaging';

const client = new PahVentureMessagingClient({ apiKey: process.env.PVM_API_KEY! });
const { lines } = await client.lines.list();
const sent = await client.messages.sendText(lines![0].phone_number_id!, '573001234567', 'Hello from TS!');
console.log(sent.wamid);
```

### Python

```bash
pip install "git+https://github.com/PahVenture/messaging-sdks.git#subdirectory=python"
```

```python
import os
from pahventure_messaging import PahVentureClient

client = PahVentureClient(api_key=os.environ["PVM_API_KEY"])
phone_number_id = client.lines.list()["lines"][0]["phone_number_id"]
sent = client.messages.send_text(phone_number_id, "573001234567", "Hello from Python!")
print(sent["wamid"])
```

### Go

```bash
go get github.com/PahVenture/messaging-sdks/go@latest
```

```go
client := pahventure.NewClient(os.Getenv("PVM_API_KEY"))
lines, _ := client.Lines.List(ctx)
sent, _ := client.Messages.SendText(ctx, lines.Lines[0].PhoneNumberId, "573001234567", "Hello from Go!")
fmt.Println(sent.Wamid)
```

### Java

```java
PahVentureClient client = PahVentureClient.builder(System.getenv("PVM_API_KEY")).build();
String phoneNumberId = client.lines().list().getLines().get(0).getPhoneNumberId();
SendMessageResponse sent = client.messages().sendText(phoneNumberId, "573001234567", "Hello from Java!");
System.out.println(sent.getWamid());
```

### PHP

```php
$client = new \PahVenture\Messaging\PahVentureClient(apiKey: getenv('PVM_API_KEY') ?: '');
$phoneNumberId = $client->lines->list()['lines'][0]['phone_number_id'];
$sent = $client->messages->sendText($phoneNumberId, '573001234567', 'Hello from PHP!');
echo $sent['wamid'];
```

## Reusable Generator Pipeline

Regenerate all 5 SDKs directly from the live OpenAPI 3.1 spec (or any local spec file) and run every test suite:

```bash
./scripts/generate-sdks.sh \
  --url https://messaging.pahventure.com/v1/openapi.json \
  --out . \
  --test
```

See [`scripts/README.md`](./scripts/README.md) and [`.github/workflows/sync-sdks.yml`](./.github/workflows/sync-sdks.yml) for CI/CD integration.

## Links

- **Developer Docs**: https://messaging.pahventure.com/en/developers/ (EN) · https://messaging.pahventure.com/es/developers/ (ES)
- **OpenAPI 3.1 Spec**: https://messaging.pahventure.com/v1/openapi.json
- **AI Harnesses (Claude, ChatGPT, Grok, Hermes)**: https://messaging.pahventure.com/en/ai/harnesses/
- **License**: [MIT](./LICENSE) — Pah Venture US, LLC
