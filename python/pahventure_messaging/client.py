# Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
from __future__ import annotations
import hashlib
import json
from typing import Any, Dict, List, Mapping, Optional, Union
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

from .errors import PahVentureApiError
from .models import (
    AddSupportCommentRequest,
    BillingCheckoutRequest,
    CloseSupportTicketRequest,
    CompatibilityCheckRequest,
    Contact,
    ContactListResponse,
    Conversation,
    ConversationListResponse,
    CreateApiKeyRequest,
    CreatedWebhookResponse,
    CreateReplyDraftRequest,
    CreateSaasConnectSessionRequest,
    CreateSupportTicketRequest,
    CreateTemplateRequest,
    CreateWebhookRequest,
    DeliveryModeRequest,
    DraftListResponse,
    ErrorResponse,
    FinalizedMediaResponse,
    HealthResponse,
    Line,
    LineListResponse,
    MarkReadRequest,
    MediaAttachmentRef,
    MediaFile,
    MediaListResponse,
    Message,
    MessageListResponse,
    MessageSearchResponse,
    OnboardingLinkRequest,
    OnboardingLinkResponse,
    PrepareMediaUploadRequest,
    PrepareMediaUploadResponse,
    ReplyDraft,
    SendMessageRequest,
    SendMessageRequestLocation,
    SendMessageRequestReaction,
    SendMessageRequestText,
    SendMessageResponse,
    SendStickerComboRequest,
    SendStickerComboResponse,
    SignedMediaUrlResponse,
    StateEvent,
    StateEventsResponse,
    SupportTicket,
    SupportTicketListResponse,
    Template,
    TemplateListResponse,
    ToggleOveragesRequest,
    UpdateDisplayNameRequest,
    UpdateWebhookRequest,
    UploadMediaFromUrlRequest,
    UpsertContactRequest,
    WebhookEndpoint,
    WebhookEventsCatalog,
    WebhookEventsCatalogEvent,
    WebhookEventsCatalogPreset,
    WebhookEventsCatalogWildcard,
    WebhookListResponse,
)
from .webhooks import verify_webhook_signature

DEFAULT_BASE_URL = "https://messaging.pahventure.com"


class _HttpTransport:
    def __init__(
        self,
        api_key: Optional[str] = None,
        base_url: str = DEFAULT_BASE_URL,
        timeout: float = 30.0,
        headers: Optional[Dict[str, str]] = None,
    ) -> None:
        self.api_key = api_key
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.default_headers = dict(headers or {})

    def _build_url(self, path: str, params: Optional[Dict[str, Any]] = None) -> str:
        url = f"{self.base_url}{path}"
        if params:
            clean = {
                k: ("true" if v else "false") if isinstance(v, bool) else str(v)
                for k, v in params.items()
                if v is not None
            }
            if clean:
                url = f"{url}?{urlencode(clean)}"
        return url

    def _build_headers(self, has_json_body: bool) -> Dict[str, str]:
        hdrs = {
            "Accept": "application/json",
            "User-Agent": "pahventure-messaging-python/0.1.0",
            **self.default_headers,
        }
        if self.api_key and not any(k.lower() == "authorization" for k in hdrs):
            hdrs["Authorization"] = f"Bearer {self.api_key}"
        if has_json_body:
            hdrs["Content-Type"] = "application/json"
        return hdrs

    def _parse_http_error(self, err: HTTPError, default_code: Optional[str] = None) -> PahVentureApiError:
        raw = err.read().decode("utf-8", errors="replace")
        parsed: Any = None
        try:
            parsed = json.loads(raw) if raw else {}
        except Exception:
            parsed = raw
        hdr_req_id = err.headers.get("x-request-id") if err.headers else None
        fallback_code = default_code or f"http_{err.code}"
        if isinstance(parsed, dict):
            msg = str(parsed.get("message") or parsed.get("error") or f"HTTP {err.code}")
            code = str(parsed.get("error") or fallback_code)
            req_id = parsed.get("request_id") or hdr_req_id
        else:
            msg = str(parsed or f"HTTP {err.code}")
            code = fallback_code
            req_id = hdr_req_id
        return PahVentureApiError(msg, err.code, code, req_id, parsed)

    def request(
        self,
        method: str,
        path: str,
        body: Any = None,
        params: Optional[Dict[str, Any]] = None,
    ) -> Any:
        url = self._build_url(path, params)
        data = json.dumps(body).encode("utf-8") if body is not None else None
        req = Request(url, data=data, headers=self._build_headers(body is not None), method=method)
        try:
            with urlopen(req, timeout=self.timeout) as resp:
                raw = resp.read().decode("utf-8")
                return json.loads(raw) if raw else {}
        except HTTPError as err:
            raise self._parse_http_error(err) from None
        except URLError as err:
            raise PahVentureApiError(f"Network error: {err.reason}", 0, "network_error") from None

    def request_binary(
        self,
        method: str,
        path: str,
        params: Optional[Dict[str, Any]] = None,
    ) -> bytes:
        url = self._build_url(path, params)
        hdrs = self._build_headers(False)
        hdrs["Accept"] = "*/*"
        if not any(k.lower() == "user-agent" for k in hdrs):
            hdrs["User-Agent"] = "pahventure-messaging-python/0.1.0"
        req = Request(url, headers=hdrs, method=method)
        try:
            with urlopen(req, timeout=self.timeout) as resp:
                return resp.read()
        except HTTPError as err:
            raise self._parse_http_error(err) from None
        except URLError as err:
            raise PahVentureApiError(f"Network error: {err.reason}", 0, "network_error") from None

    def upload_raw(self, url: str, method: str, data: bytes, headers: Dict[str, str]) -> None:
        hdrs = dict(headers)
        if not any(k.lower() == "user-agent" for k in hdrs):
            hdrs["User-Agent"] = "pahventure-messaging-python/0.1.0"
        req = Request(url, data=data, headers=hdrs, method=method)
        try:
            with urlopen(req, timeout=self.timeout) as resp:
                resp.read()
        except HTTPError as err:
            raise self._parse_http_error(err, default_code="media_upload_failed") from None
        except URLError as err:
            raise PahVentureApiError(f"Network error: {err.reason}", 0, "network_error") from None


class LinesResource:
    def __init__(self, transport: _HttpTransport) -> None:
        self._transport = transport

    def list(self) -> LineListResponse:
        """List connected WhatsApp Business lines (unlimited lines, $0/line) including `delivery_mode`"""
        return self._transport.request("GET", "/v1/lines")

    def get_sync_state(self) -> Dict[str, Any]:
        """Coexistence device sync progress (contacts & 6-month history)"""
        return self._transport.request("GET", "/v1/lines/sync-state")

    def configure_automation(self, phone_number_id: str, body: Dict[str, Any]) -> Dict[str, Any]:
        """Configure conversational automation (slash commands & ice breakers)"""
        return self._transport.request("POST", f"/v1/lines/{quote(str(phone_number_id), safe='')}/automation", body=body)

    def set_delivery_mode(self, phone_number_id: str, body: Union[DeliveryModeRequest, Dict[str, Any]]) -> Dict[str, Any]:
        """Switch line between `full_memory` and `direct_relay`"""
        return self._transport.request("POST", f"/v1/lines/{quote(str(phone_number_id), safe='')}/delivery-mode", body=body)

    def get_display_name_status(self, phone_number_id: str) -> Dict[str, Any]:
        """Get WhatsApp Business Display Name verification and re-registration status"""
        return self._transport.request("GET", f"/v1/lines/{quote(str(phone_number_id), safe='')}/display-name")

    def update_display_name(self, phone_number_id: str, body: Union[UpdateDisplayNameRequest, Dict[str, Any]]) -> Dict[str, Any]:
        """Request a WhatsApp Business Display Name change via Meta verification"""
        return self._transport.request("POST", f"/v1/lines/{quote(str(phone_number_id), safe='')}/display-name", body=body)

    def get_business_profile(self, phone_number_id: str) -> Dict[str, Any]:
        """Get WhatsApp Business Profile (about, address, description, email, profile photo, websites, vertical)"""
        return self._transport.request("GET", f"/v1/lines/{quote(str(phone_number_id), safe='')}/profile")

    def update_business_profile(self, phone_number_id: str, body: Dict[str, Any]) -> Dict[str, Any]:
        """Update WhatsApp Business Profile fields including optional `profile_picture_file_id`"""
        return self._transport.request("POST", f"/v1/lines/{quote(str(phone_number_id), safe='')}/profile", body=body)

    def list_qr_codes(self, phone_number_id: str) -> Dict[str, Any]:
        """List WhatsApp QR codes & short links"""
        return self._transport.request("GET", f"/v1/lines/{quote(str(phone_number_id), safe='')}/qr-codes")

    def create_qr_code(self, phone_number_id: str, body: Dict[str, Any]) -> Dict[str, Any]:
        """Create QR code"""
        return self._transport.request("POST", f"/v1/lines/{quote(str(phone_number_id), safe='')}/qr-codes", body=body)

    def delete_qr_code(self, phone_number_id: str, code: str) -> Dict[str, Any]:
        """Delete QR code"""
        return self._transport.request("DELETE", f"/v1/lines/{quote(str(phone_number_id), safe='')}/qr-codes/{quote(str(code), safe='')}")

    def trigger_coexistence_sync(self, phone_number_id: str) -> Dict[str, Any]:
        """Trigger Coexistence contacts/history sync within 24h window"""
        return self._transport.request("POST", f"/v1/lines/{quote(str(phone_number_id), safe='')}/sync")


class MessagesResource:
    def __init__(self, transport: _HttpTransport) -> None:
        self._transport = transport

    def send(self, phone_number_id: str, body: Union[SendMessageRequest, Dict[str, Any]]) -> SendMessageResponse:
        """Send a WhatsApp message (text, reply, media, sticker, location, contacts, reaction, interactive, template)"""
        return self._transport.request("POST", f"/v1/lines/{quote(str(phone_number_id), safe='')}/messages", body=body)

    def send_sticker_combo(self, phone_number_id: str, body: Union[SendStickerComboRequest, Dict[str, Any]]) -> SendStickerComboResponse:
        """Send a 512x512 WebP sticker followed by an audio clip or voice note (two-message combo)"""
        return self._transport.request("POST", f"/v1/lines/{quote(str(phone_number_id), safe='')}/messages/sticker-combo", body=body)

    def mark_read(self, phone_number_id: str, wamid: str, body: Optional[Union[MarkReadRequest, Dict[str, Any]]] = None) -> Dict[str, Any]:
        """Mark message as read with optional typing indicator"""
        return self._transport.request("POST", f"/v1/lines/{quote(str(phone_number_id), safe='')}/messages/{quote(str(wamid), safe='')}/read", body=body)
    def send_text(
        self,
        phone_number_id: str,
        to: str,
        body: str,
        preview_url: Optional[bool] = None,
        reply_to_wamid: Optional[str] = None,
        recipient: Optional[str] = None,
    ) -> SendMessageResponse:
        """Convenience helper: send a WhatsApp text message."""
        text_obj: Dict[str, Any] = {"body": body}
        if preview_url is not None:
            text_obj["preview_url"] = preview_url
        payload: Dict[str, Any] = {"to": to, "type": "text", "text": text_obj}
        if reply_to_wamid:
            payload["reply_to_wamid"] = reply_to_wamid
        if recipient:
            payload["recipient"] = recipient
        return self.send(phone_number_id, payload)

    def send_template(
        self,
        phone_number_id: str,
        to: str,
        template: Dict[str, Any],
    ) -> SendMessageResponse:
        """Convenience helper: send an approved WhatsApp template message."""
        return self.send(phone_number_id, {"to": to, "type": "template", "template": template})

    def send_media(
        self,
        phone_number_id: str,
        to: str,
        kind: str,
        attachment: Union[MediaAttachmentRef, Dict[str, Any]],
    ) -> SendMessageResponse:
        """Convenience helper: send an image, video, audio, document, or sticker."""
        return self.send(phone_number_id, {"to": to, "type": kind, kind: attachment})

    def send_sticker(
        self,
        phone_number_id: str,
        to: str,
        attachment: Union[MediaAttachmentRef, Dict[str, Any]],
    ) -> SendMessageResponse:
        """Convenience helper: send a 512x512 WebP sticker."""
        return self.send_media(phone_number_id, to, "sticker", attachment)

    def send_reaction(
        self,
        phone_number_id: str,
        to: str,
        message_id: str,
        emoji: str,
    ) -> SendMessageResponse:
        """Convenience helper: react to an existing message with an emoji."""
        return self.send(
            phone_number_id,
            {"to": to, "type": "reaction", "reaction": {"message_id": message_id, "emoji": emoji}},
        )


class ConversationsResource:
    def __init__(self, transport: _HttpTransport) -> None:
        self._transport = transport

    def list(self) -> ConversationListResponse:
        """List conversations with unread counts and 24h service windows"""
        return self._transport.request("GET", "/v1/conversations")

    def list_messages(self, conversation_id: str) -> MessageListResponse:
        """List conversation message history including inline signed sticker and media URLs"""
        return self._transport.request("GET", f"/v1/conversations/{quote(str(conversation_id), safe='')}/messages")

    def search_messages(self, q: str) -> MessageSearchResponse:
        """Full-text message search"""
        params: Dict[str, Any] = {}
        if q is not None:
            params["q"] = q
        return self._transport.request("GET", "/v1/messages/search", params=params)


class ContactsResource:
    def __init__(self, transport: _HttpTransport) -> None:
        self._transport = transport

    def list(self) -> ContactListResponse:
        """List WhatsApp contacts"""
        return self._transport.request("GET", "/v1/contacts")

    def upsert(self, body: Union[UpsertContactRequest, Dict[str, Any]]) -> Dict[str, Any]:
        """Create or update contact"""
        return self._transport.request("POST", "/v1/contacts", body=body)

    def block_users(self, phone_number_id: str, body: Dict[str, Any]) -> Dict[str, Any]:
        """Block WhatsApp users"""
        return self._transport.request("POST", f"/v1/lines/{quote(str(phone_number_id), safe='')}/block-users", body=body)

    def unblock_users(self, phone_number_id: str, body: Dict[str, Any]) -> Dict[str, Any]:
        """Unblock WhatsApp users"""
        return self._transport.request("DELETE", f"/v1/lines/{quote(str(phone_number_id), safe='')}/block-users", body=body)


class MediaResource:
    def __init__(self, transport: _HttpTransport) -> None:
        self._transport = transport

    def list(self) -> MediaListResponse:
        """List stored media files and 512x512 WebP stickers (includes ready-to-render preview_url)"""
        return self._transport.request("GET", "/v1/media")

    def upload_from_url(self, body: Union[UploadMediaFromUrlRequest, Dict[str, Any]]) -> FinalizedMediaResponse:
        """Import a media file (up to 25 MB) directly from a public or presigned HTTPS URL server-side with SSRF, WhatsApp, and quota validation"""
        return self._transport.request("POST", "/v1/media/from-url", body=body)

    def prepare_upload(self, body: Union[PrepareMediaUploadRequest, Dict[str, Any]]) -> PrepareMediaUploadResponse:
        """Step 1: Prepare a signed large-media upload session (up to 16 MB video/audio, 5 MB image, 100 MB document)"""
        return self._transport.request("POST", "/v1/media/uploads/prepare", body=body)

    def finalize_upload(self, upload_id: str) -> FinalizedMediaResponse:
        """Step 3: Verify SHA-256 & WhatsApp constraints, register reusable file_id, and return signed download URL"""
        return self._transport.request("POST", f"/v1/media/uploads/{quote(str(upload_id), safe='')}/finalize")

    def download(self, file_id: str) -> bytes:
        """Stream download of stored media or sticker"""
        return self._transport.request_binary("GET", f"/v1/media/{quote(str(file_id), safe='')}")

    def get_signed_url(self, file_id: str, ttl_secs: Optional[int] = None) -> SignedMediaUrlResponse:
        """Generate a short-lived streaming signed download URL"""
        params: Dict[str, Any] = {}
        if ttl_secs is not None:
            params["ttl_secs"] = ttl_secs
        return self._transport.request("GET", f"/v1/media/{quote(str(file_id), safe='')}/signed-url", params=params)
    def upload_file(
        self,
        data: bytes,
        file_name: str,
        mime_type: str,
        kind: str,
        phone_number_id: Optional[str] = None,
        upload_target: str = "auto",
    ) -> FinalizedMediaResponse:
        """High-level 3-step media upload: prepare -> PUT bytes -> finalize with SHA-256 verification."""
        sha256_hex = hashlib.sha256(data).hexdigest()
        req: Dict[str, Any] = {
            "file_name": file_name,
            "mime_type": mime_type,
            "size": len(data),
            "kind": kind,
            "sha256": sha256_hex,
            "upload_target": upload_target,
        }
        if phone_number_id:
            req["phone_number_id"] = phone_number_id
        prepared = self.prepare_upload(req)
        upload_url = prepared.get("upload_url")
        upload_id = prepared.get("upload_id")
        if not upload_url or not upload_id:
            raise PahVentureApiError("Invalid prepare_upload response", 500, "invalid_upload_session")
        headers = dict(prepared.get("headers") or {})
        if not any(k.lower() == "content-type" for k in headers):
            headers["Content-Type"] = mime_type
        self._transport.upload_raw(upload_url, prepared.get("method") or "PUT", data, headers)
        return self.finalize_upload(upload_id)


class TemplatesResource:
    def __init__(self, transport: _HttpTransport) -> None:
        self._transport = transport

    def create_media_header_handle(self, phone_number_id: str, file_id: str) -> Dict[str, Any]:
        """Prepare a media file as a WhatsApp template header"""
        return self._transport.request("POST", f"/v1/lines/{quote(str(phone_number_id), safe='')}/media/{quote(str(file_id), safe='')}/header-handle")

    def create(self, phone_number_id: str, body: Union[CreateTemplateRequest, Dict[str, Any]]) -> Dict[str, Any]:
        """Create a WhatsApp message template"""
        return self._transport.request("POST", f"/v1/lines/{quote(str(phone_number_id), safe='')}/templates", body=body)

    def sync(self, phone_number_id: str) -> Dict[str, Any]:
        """Sync WhatsApp message templates"""
        return self._transport.request("POST", f"/v1/lines/{quote(str(phone_number_id), safe='')}/templates/sync")

    def delete(self, phone_number_id: str, name: str) -> Dict[str, Any]:
        """Delete a WhatsApp message template"""
        return self._transport.request("DELETE", f"/v1/lines/{quote(str(phone_number_id), safe='')}/templates/{quote(str(name), safe='')}")

    def list(self) -> TemplateListResponse:
        """List synchronized message templates"""
        return self._transport.request("GET", "/v1/templates")


class DraftsResource:
    def __init__(self, transport: _HttpTransport) -> None:
        self._transport = transport

    def list(self, status: Optional[str] = None) -> DraftListResponse:
        """List Human-Approval AI Reply Drafts"""
        params: Dict[str, Any] = {}
        if status is not None:
            params["status"] = status
        return self._transport.request("GET", "/v1/drafts", params=params)

    def create(self, body: Union[CreateReplyDraftRequest, Dict[str, Any]]) -> ReplyDraft:
        """Stage an AI reply draft for human approval before sending on WhatsApp"""
        return self._transport.request("POST", "/v1/drafts", body=body)

    def approve(self, draft_id: str) -> Dict[str, Any]:
        """Approve and immediately send a pending AI reply draft on WhatsApp"""
        return self._transport.request("POST", f"/v1/drafts/{quote(str(draft_id), safe='')}/approve")

    def reject(self, draft_id: str) -> Dict[str, Any]:
        """Reject a pending AI reply draft without sending"""
        return self._transport.request("POST", f"/v1/drafts/{quote(str(draft_id), safe='')}/reject")


class WebhooksResource:
    def __init__(self, transport: _HttpTransport) -> None:
        self._transport = transport

    def list(self) -> WebhookListResponse:
        """List outbound webhook endpoints (including subscribed events, line_ids, signature_format, and enabled state)"""
        return self._transport.request("GET", "/v1/webhooks")

    def create(self, body: Union[CreateWebhookRequest, Dict[str, Any]]) -> CreatedWebhookResponse:
        """Create signed outbound webhook endpoint with event and line filtering"""
        return self._transport.request("POST", "/v1/webhooks", body=body)

    def list_deliveries(self, endpoint_id: Optional[str] = None, limit: Optional[int] = None) -> Dict[str, Any]:
        """Inspect deduplicated outbound webhook delivery history"""
        params: Dict[str, Any] = {}
        if endpoint_id is not None:
            params["endpoint_id"] = endpoint_id
        if limit is not None:
            params["limit"] = limit
        return self._transport.request("GET", "/v1/webhooks/deliveries", params=params)

    def list_events(self) -> WebhookEventsCatalog:
        """List all valid outbound webhook event types, category wildcards, and curated presets"""
        return self._transport.request("GET", "/v1/webhooks/events")

    def update(self, endpoint_id: str, body: Union[UpdateWebhookRequest, Dict[str, Any]]) -> WebhookEndpoint:
        """Update outbound webhook endpoint (events, line_ids, signature_format, URL, secret, or enabled state)"""
        return self._transport.request("PATCH", f"/v1/webhooks/{quote(str(endpoint_id), safe='')}", body=body)

    def delete(self, endpoint_id: str) -> Dict[str, Any]:
        """Delete outbound webhook endpoint"""
        return self._transport.request("DELETE", f"/v1/webhooks/{quote(str(endpoint_id), safe='')}")

    def rotate_secret(self, endpoint_id: str) -> Dict[str, Any]:
        """Rotate webhook signing_secret"""
        return self._transport.request("POST", f"/v1/webhooks/{quote(str(endpoint_id), safe='')}/rotate-secret")

    def test(self, endpoint_id: str) -> Dict[str, Any]:
        """Send a signed test webhook event"""
        return self._transport.request("POST", f"/v1/webhooks/{quote(str(endpoint_id), safe='')}/test")
    def verify_signature(
        self,
        payload: Union[str, bytes],
        headers: Mapping[str, str],
        secret: str,
        signature_format: str = "pvm",
        signature_header: Optional[str] = None,
        tolerance_seconds: int = 300,
        now_seconds: Optional[int] = None,
    ) -> bool:
        """Verify an incoming webhook request signature in constant time."""
        return verify_webhook_signature(
            payload=payload,
            headers=headers,
            secret=secret,
            signature_format=signature_format,
            signature_header=signature_header,
            tolerance_seconds=tolerance_seconds,
            now_seconds=now_seconds,
        )


class OnboardingResource:
    def __init__(self, transport: _HttpTransport) -> None:
        self._transport = transport

    def list_connect_sessions(self) -> Dict[str, Any]:
        """List Third-Party SaaS end-customer connect sessions (`external_ref`)"""
        return self._transport.request("GET", "/v1/onboarding/connect-sessions")

    def create_connect_session(self, body: Union[CreateSaasConnectSessionRequest, Dict[str, Any]]) -> Dict[str, Any]:
        """Create a temporary Third-Party SaaS connect session URL bound to your `external_ref`"""
        return self._transport.request("POST", "/v1/onboarding/connect-sessions", body=body)

    def revoke_connect_session(self, session_id: str) -> Dict[str, Any]:
        """Revoke an isolated Third-Party SaaS connect session"""
        return self._transport.request("DELETE", f"/v1/onboarding/connect-sessions/{quote(str(session_id), safe='')}")

    def create_link(self, body: Optional[Union[OnboardingLinkRequest, Dict[str, Any]]] = None) -> OnboardingLinkResponse:
        """Issue a short-lived single-use onboarding handoff URL to link a WhatsApp Business line"""
        return self._transport.request("POST", "/v1/onboarding/link", body=body)


class SupportResource:
    def __init__(self, transport: _HttpTransport) -> None:
        self._transport = transport

    def list_tickets(self, status: Optional[str] = None, limit: Optional[int] = None) -> SupportTicketListResponse:
        """List support / PQR tickets isolated to the current workspace"""
        params: Dict[str, Any] = {}
        if status is not None:
            params["status"] = status
        if limit is not None:
            params["limit"] = limit
        return self._transport.request("GET", "/v1/support/tickets", params=params)

    def create_ticket(self, body: Union[CreateSupportTicketRequest, Dict[str, Any]]) -> SupportTicket:
        """Create a support / PQR ticket with idempotency_key, structured metadata, and optional file attachments"""
        return self._transport.request("POST", "/v1/support/tickets", body=body)

    def get_ticket(self, ticket_id: str) -> Dict[str, Any]:
        """Inspect a workspace support / PQR ticket with live status and public support comments"""
        return self._transport.request("GET", f"/v1/support/tickets/{quote(str(ticket_id), safe='')}")

    def close_ticket(self, ticket_id: str, body: Optional[Union[CloseSupportTicketRequest, Dict[str, Any]]] = None) -> Dict[str, Any]:
        """Close an open, in_progress, or reopened support / PQR ticket"""
        return self._transport.request("POST", f"/v1/support/tickets/{quote(str(ticket_id), safe='')}/close", body=body)

    def add_comment(self, ticket_id: str, body: Union[AddSupportCommentRequest, Dict[str, Any]]) -> Dict[str, Any]:
        """Add a customer comment and optional media library attachments to an existing support ticket"""
        return self._transport.request("POST", f"/v1/support/tickets/{quote(str(ticket_id), safe='')}/comments", body=body)

    def reopen_ticket(self, ticket_id: str) -> Dict[str, Any]:
        """Reopen a previously resolved or closed support / PQR ticket"""
        return self._transport.request("POST", f"/v1/support/tickets/{quote(str(ticket_id), safe='')}/reopen")


class WorkspaceResource:
    def __init__(self, transport: _HttpTransport) -> None:
        self._transport = transport

    def get_health(self) -> HealthResponse:
        """Public service availability check"""
        return self._transport.request("GET", "/health")

    def list_api_keys(self) -> Dict[str, Any]:
        """List scoped API keys"""
        return self._transport.request("GET", "/v1/api-keys")

    def create_api_key(self, body: Union[CreateApiKeyRequest, Dict[str, Any]]) -> Dict[str, Any]:
        """Create scoped API key with optional line allowlist"""
        return self._transport.request("POST", "/v1/api-keys", body=body)

    def revoke_api_key(self, key_id: str) -> Dict[str, Any]:
        """Revoke an API key"""
        return self._transport.request("DELETE", f"/v1/api-keys/{quote(str(key_id), safe='')}")

    def create_billing_checkout(self, body: Union[BillingCheckoutRequest, Dict[str, Any]]) -> Dict[str, Any]:
        """Create a hosted USD checkout session for Starter, Pro, Scale, or Pay-as-you-go top-ups"""
        return self._transport.request("POST", "/v1/billing/checkout", body=body)

    def toggle_billing_overages(self, body: Union[ToggleOveragesRequest, Dict[str, Any]]) -> Dict[str, Any]:
        """Toggle opt-in metered overages on or off"""
        return self._transport.request("POST", "/v1/billing/overages", body=body)

    def create_billing_portal_session(self) -> Dict[str, Any]:
        """Open the self-service billing portal for invoices, payment methods, and plan changes"""
        return self._transport.request("POST", "/v1/billing/portal")

    def get_billing_wallet(self) -> Dict[str, Any]:
        """Inspect prepaid USD credit balance and ledger history"""
        return self._transport.request("GET", "/v1/billing/wallet")

    def check_compatibility(self, body: Union[CompatibilityCheckRequest, Dict[str, Any]]) -> Dict[str, Any]:
        """Pre-checkout WhatsApp Business & AI/Developer compatibility checker (no card required)"""
        return self._transport.request("POST", "/v1/compatibility/check", body=body)

    def get_current_identity(self) -> Dict[str, Any]:
        """Current authenticated identity, email verification state, and workspace memberships"""
        return self._transport.request("GET", "/v1/me")

    def get_state_events(self, since_seq: Optional[int] = None, limit: Optional[int] = None, line_id: Optional[str] = None) -> StateEventsResponse:
        """Incremental messaging event feed"""
        params: Dict[str, Any] = {}
        if since_seq is not None:
            params["since_seq"] = since_seq
        if limit is not None:
            params["limit"] = limit
        if line_id is not None:
            params["line_id"] = line_id
        return self._transport.request("GET", "/v1/state/events", params=params)

    def get_state_summary(self) -> Dict[str, Any]:
        """Workspace messaging summary counters"""
        return self._transport.request("GET", "/v1/state/summary")

    def get_account_usage(self) -> Dict[str, Any]:
        """Current plan quotas, fair-metering breakdown, next-invoice estimator, USD wallet balance, and live usage"""
        return self._transport.request("GET", "/v1/usage")


class PahVentureClient:
    """Official Python client for Pah Venture Messaging (WhatsApp Business API)."""

    def __init__(
        self,
        api_key: Optional[str] = None,
        base_url: str = DEFAULT_BASE_URL,
        timeout: float = 30.0,
        headers: Optional[Dict[str, str]] = None,
    ) -> None:
        self._transport = _HttpTransport(
            api_key=api_key,
            base_url=base_url,
            timeout=timeout,
            headers=headers,
        )
        self.lines = LinesResource(self._transport)
        self.messages = MessagesResource(self._transport)
        self.conversations = ConversationsResource(self._transport)
        self.contacts = ContactsResource(self._transport)
        self.media = MediaResource(self._transport)
        self.templates = TemplatesResource(self._transport)
        self.drafts = DraftsResource(self._transport)
        self.webhooks = WebhooksResource(self._transport)
        self.onboarding = OnboardingResource(self._transport)
        self.support = SupportResource(self._transport)
        self.workspace = WorkspaceResource(self._transport)
