# Pah Venture Messaging — Java SDK

Official Java 17+ client generated from the [Pah Venture Messaging OpenAPI 3.1 specification](https://messaging.pahventure.com/v1/openapi.json).

- Uses Java's built-in `java.net.http.HttpClient` + Jackson JSON mapping
- Fluent POJO models for all REST resources
- Built-in 3-step media uploader (`client.media().uploadFile(...)`) with SHA-256 verification
- Constant-time `WebhookVerifier.verify(...)` for all 5 signature formats (`pvm`, `stripe`, `standard_webhooks`, `github`, `bearer`)

## Build & Install Locally

```bash
git clone https://github.com/PahVenture/messaging-sdks.git
cd messaging-sdks/java
mvn install
```

Add the Maven dependency:

```xml
<dependency>
    <groupId>com.pahventure</groupId>
    <artifactId>messaging-sdk</artifactId>
    <version>0.1.0</version>
</dependency>
```

## Quickstart

```java
import com.pahventure.messaging.PahVentureClient;
import com.pahventure.messaging.model.LineListResponse;
import com.pahventure.messaging.model.SendMessageResponse;

PahVentureClient client = PahVentureClient.builder(System.getenv("PVM_API_KEY")).build();

LineListResponse lines = client.lines().list();
String phoneNumberId = lines.getLines().get(0).getPhoneNumberId();

SendMessageResponse sent = client.messages()
        .sendText(phoneNumberId, "573001234567", "Hello from Java!");
System.out.println("Sent WAMID: " + sent.getWamid());
```

## Resources Included

- `client.lines()` — `list()`, `getSyncState()`, `configureAutomation()`, `setDeliveryMode()`, `getDisplayNameStatus()`, `updateDisplayName()`, `getBusinessProfile()`, `updateBusinessProfile()`, `listQrCodes()`, `createQrCode()`, `deleteQrCode()`, `triggerCoexistenceSync()`
- `client.messages()` — `send()`, `sendStickerCombo()`, `markRead()`
- `client.conversations()` — `list()`, `listMessages()`, `searchMessages()`
- `client.contacts()` — `list()`, `upsert()`, `blockUsers()`, `unblockUsers()`
- `client.media()` — `list()`, `uploadFromUrl()`, `prepareUpload()`, `finalizeUpload()`, `download()`, `getSignedUrl()`
- `client.templates()` — `createMediaHeaderHandle()`, `create()`, `sync()`, `delete()`, `list()`
- `client.drafts()` — `list()`, `create()`, `approve()`, `reject()`
- `client.webhooks()` — `list()`, `create()`, `listDeliveries()`, `listEvents()`, `update()`, `delete()`, `rotateSecret()`, `test()`
- `client.onboarding()` — `listConnectSessions()`, `createConnectSession()`, `revokeConnectSession()`, `createLink()`
- `client.support()` — `listTickets()`, `createTicket()`, `getTicket()`, `closeTicket()`, `addComment()`, `reopenTicket()`
- `client.workspace()` — `getHealth()`, `listApiKeys()`, `createApiKey()`, `revokeApiKey()`, `createBillingCheckout()`, `toggleBillingOverages()`, `createBillingPortalSession()`, `getBillingWallet()`, `checkCompatibility()`, `getCurrentIdentity()`, `getStateEvents()`, `getStateSummary()`, `getAccountUsage()`

## Documentation

Full Developer Docs: https://messaging.pahventure.com/en/developers/
