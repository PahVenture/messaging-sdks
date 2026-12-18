# Pah Venture Messaging — Python SDK

Official, zero-dependency Python 3.9+ client generated from the [Pah Venture Messaging OpenAPI 3.1 specification](https://messaging.pahventure.com/v1/openapi.json).

- **Zero external runtime dependencies** (uses Python standard library only)
- **Complete `TypedDict` models** for every request and response
- **Built-in 3-step media uploader** (`client.media.upload_file`) with SHA-256 verification
- **Constant-time webhook signature verification** for all 5 formats (`pvm`, `stripe`, `standard_webhooks`, `github`, `bearer`)

## Installation

```bash
pip install "git+https://github.com/PahVenture/messaging-sdks.git#subdirectory=python"
```

## Quickstart

```python
import os
from pahventure_messaging import PahVentureClient, verify_webhook_signature

client = PahVentureClient(api_key=os.environ["PVM_API_KEY"])

# 1. List connected WhatsApp Business lines
lines = client.lines.list()["lines"]
phone_number_id = lines[0]["phone_number_id"]

# 2. Send a text message
sent = client.messages.send_text(phone_number_id, "573001234567", "Hello from Python!")
print("Sent WAMID:", sent["wamid"])

# 3. Upload and send a WebP sticker
with open("welcome.webp", "rb") as f:
    uploaded = client.media.upload_file(f.read(), "welcome.webp", "image/webp", "sticker", phone_number_id)
client.messages.send_sticker(phone_number_id, "573001234567", {"file_id": uploaded["file_id"]})

# 4. Verify incoming webhooks
is_valid = verify_webhook_signature(raw_body, request.headers, os.environ["PVM_WEBHOOK_SECRET"], "pvm")
```

## Resources Included

- `client.lines` — `list()`, `get_sync_state()`, `configure_automation()`, `set_delivery_mode()`, `get_display_name_status()`, `update_display_name()`, `get_business_profile()`, `update_business_profile()`, `list_qr_codes()`, `create_qr_code()`, `delete_qr_code()`, `trigger_coexistence_sync()`
- `client.messages` — `send()`, `send_sticker_combo()`, `mark_read()`
- `client.conversations` — `list()`, `list_messages()`, `search_messages()`
- `client.contacts` — `list()`, `upsert()`, `block_users()`, `unblock_users()`
- `client.media` — `list()`, `upload_from_url()`, `prepare_upload()`, `finalize_upload()`, `download()`, `get_signed_url()`
- `client.templates` — `create_media_header_handle()`, `create()`, `sync()`, `delete()`, `list()`
- `client.drafts` — `list()`, `create()`, `approve()`, `reject()`
- `client.webhooks` — `list()`, `create()`, `list_deliveries()`, `list_events()`, `update()`, `delete()`, `rotate_secret()`, `test()`
- `client.onboarding` — `list_connect_sessions()`, `create_connect_session()`, `revoke_connect_session()`, `create_link()`
- `client.support` — `list_tickets()`, `create_ticket()`, `get_ticket()`, `close_ticket()`, `add_comment()`, `reopen_ticket()`
- `client.workspace` — `get_health()`, `list_api_keys()`, `create_api_key()`, `revoke_api_key()`, `create_billing_checkout()`, `toggle_billing_overages()`, `create_billing_portal_session()`, `get_billing_wallet()`, `check_compatibility()`, `get_current_identity()`, `get_state_events()`, `get_state_summary()`, `get_account_usage()`

## Documentation

Full Developer Docs: https://messaging.pahventure.com/en/developers/
