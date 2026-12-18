# Pah Venture Messaging — Go SDK

Official, zero-dependency Go 1.21+ client generated from the [Pah Venture Messaging OpenAPI 3.1 specification](https://messaging.pahventure.com/v1/openapi.json).

- **Zero external dependencies** — Go standard library only
- **Context-first API** (`context.Context` on every request)
- **Built-in 3-step media uploader** (`client.Media.UploadFile`) with SHA-256 verification
- **Constant-time webhook signature verification** for all 5 formats (`pvm`, `stripe`, `standard_webhooks`, `github`, `bearer`)

## Installation

```bash
go get github.com/PahVenture/messaging-sdks/go@latest
```

## Quickstart

```go
package main

import (
	"context"
	"fmt"
	"os"

	pahventure "github.com/PahVenture/messaging-sdks/go"
)

func main() {
	client := pahventure.NewClient(os.Getenv("PVM_API_KEY"))
	ctx := context.Background()

	lines, err := client.Lines.List(ctx)
	if err != nil {
		panic(err)
	}
	phoneNumberID := lines.Lines[0].PhoneNumberId

	sent, err := client.Messages.SendText(ctx, phoneNumberID, "573001234567", "Hello from Go!")
	if err != nil {
		panic(err)
	}
	fmt.Println("Sent WAMID:", sent.Wamid)
}
```

## Resources Included

- `client.Lines` — `List()`, `GetSyncState()`, `ConfigureAutomation()`, `SetDeliveryMode()`, `GetDisplayNameStatus()`, `UpdateDisplayName()`, `GetBusinessProfile()`, `UpdateBusinessProfile()`, `ListQrCodes()`, `CreateQrCode()`, `DeleteQrCode()`, `TriggerCoexistenceSync()`
- `client.Messages` — `Send()`, `SendStickerCombo()`, `MarkRead()`
- `client.Conversations` — `List()`, `ListMessages()`, `SearchMessages()`
- `client.Contacts` — `List()`, `Upsert()`, `BlockUsers()`, `UnblockUsers()`
- `client.Media` — `List()`, `UploadFromUrl()`, `PrepareUpload()`, `FinalizeUpload()`, `Download()`, `GetSignedUrl()`
- `client.Templates` — `CreateMediaHeaderHandle()`, `Create()`, `Sync()`, `Delete()`, `List()`
- `client.Drafts` — `List()`, `Create()`, `Approve()`, `Reject()`
- `client.Webhooks` — `List()`, `Create()`, `ListDeliveries()`, `ListEvents()`, `Update()`, `Delete()`, `RotateSecret()`, `Test()`
- `client.Onboarding` — `ListConnectSessions()`, `CreateConnectSession()`, `RevokeConnectSession()`, `CreateLink()`
- `client.Support` — `ListTickets()`, `CreateTicket()`, `GetTicket()`, `CloseTicket()`, `AddComment()`, `ReopenTicket()`
- `client.Workspace` — `GetHealth()`, `ListApiKeys()`, `CreateApiKey()`, `RevokeApiKey()`, `CreateBillingCheckout()`, `ToggleBillingOverages()`, `CreateBillingPortalSession()`, `GetBillingWallet()`, `CheckCompatibility()`, `GetCurrentIdentity()`, `GetStateEvents()`, `GetStateSummary()`, `GetAccountUsage()`

## Documentation

Full Developer Docs: https://messaging.pahventure.com/en/developers/
