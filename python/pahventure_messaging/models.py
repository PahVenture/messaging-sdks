# Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
from __future__ import annotations
from typing import Any, Dict, List, TypedDict

class AddSupportCommentRequest(TypedDict, total=False):
    body: str
    file_ids: List[str]

class BillingCheckoutRequest(TypedDict, total=False):
    apply_launch_promo: bool
    cycle: str
    kind: str
    plan_id: str
    topup_usd: int

class CloseSupportTicketRequest(TypedDict, total=False):
    note: str
    resolution: str

class CompatibilityCheckRequest(TypedDict, total=False):
    ai_client: str
    country_code: str
    monthly_messages_est: int
    needs_groups: bool
    use_case: str
    whatsapp_app_type: str
    whatsapp_version_ok: bool

class Contact(TypedDict, total=False):
    blocked: bool
    bsuid: str
    contact_id: str
    phone_number_id: str
    profile_name: str
    updated_at: int
    username: str
    wa_id: str

class ContactListResponse(TypedDict, total=False):
    contacts: List[Contact]

class Conversation(TypedDict, total=False):
    contact_id: str
    conversation_id: str
    last_actor: str
    last_message_at: int
    phone_number_id: str
    service_window_expires_at: int
    unread_count: int

class ConversationListResponse(TypedDict, total=False):
    conversations: List[Conversation]

class CreateApiKeyRequest(TypedDict, total=False):
    allowed_line_ids: List[str]
    name: str
    scopes: List[str]

class CreatedWebhookResponse(TypedDict, total=False):
    created_at: int
    effective_signature_header: str
    enabled: bool
    endpoint_id: str
    events: List[str]
    line_ids: List[str]
    name: str
    signature_format: str
    signature_header: str
    signing_secret: str
    target_url: str

class CreateReplyDraftRequest(TypedDict, total=False):
    body: str
    conversation_id: str
    phone_number_id: str
    recipient: str
    reply_to_wamid: str
    to: str

class CreateSaasConnectSessionRequest(TypedDict, total=False):
    customer_name: str
    expires_in_hours: int
    external_ref: str
    mode: str
    redirect_url: str
    webhook_url: str

class CreateSupportTicketRequest(TypedDict, total=False):
    client_name: str
    conversation_id: str
    cursor_seq: int
    description: str
    file_id: str
    file_ids: List[str]
    idempotency_key: str
    impact: str
    incident_timestamp: str
    mcp_tool: str
    message_id: str
    meta_error_code: int
    meta_error_message: str
    phone_number_id: str
    pqr_type: str
    priority: str
    severity: str
    template_name: str
    title: str
    wamid: str

class CreateTemplateRequest(TypedDict, total=False):
    category: str
    components: List[Dict[str, Any]]
    header_file_id: str
    language: str
    name: str

class CreateWebhookRequest(TypedDict, total=False):
    """Register a signed HTTPS outbound webhook endpoint. Supported signature_format modes: `pvm` (default), `stripe`, `standard_webhooks`, `github`, and `bearer`."""
    enabled: bool
    events: List[str]
    line_ids: List[str]
    name: str
    signature_format: str
    signature_header: str
    signing_secret: str
    target_url: str

class DeliveryModeRequest(TypedDict, total=False):
    delivery_mode: str

class DraftListResponse(TypedDict, total=False):
    drafts: List[ReplyDraft]

class ErrorResponse(TypedDict, total=False):
    error: str
    message: str
    request_id: str

class FinalizedMediaResponse(TypedDict, total=False):
    byte_len: int
    direct_signed_download_url: str
    download_url_expires_at: int
    file_id: str
    file_name: str
    kind: str
    mime_type: str
    ok: bool
    sha256: str
    signed_download_url: str
    upload_id: str

class HealthResponse(TypedDict, total=False):
    ok: bool
    service: str
    status: str

class Line(TypedDict, total=False):
    delivery_mode: str
    display_phone_number: str
    messaging_account_id: str
    meta_status: str
    mps_limit: int
    onboarding_mode: str
    phone_number_id: str
    quality_rating: str
    registration_state: str
    verified_name: str

class LineListResponse(TypedDict, total=False):
    lines: List[Line]

class MarkReadRequest(TypedDict, total=False):
    typing_indicator: bool

class MediaAttachmentRef(TypedDict, total=False):
    caption: str
    file_id: str
    filename: str
    id: str
    link: str
    upload_id: str
    voice: bool

class MediaFile(TypedDict, total=False):
    animated: bool
    byte_len: int
    created_at: int
    duration_ms: int
    file_id: str
    file_name: str
    frame_count: int
    height: int
    kind: str
    mime_type: str
    phone_number_id: str
    preview_url: str
    sha256: str
    status: str
    width: int

class MediaListResponse(TypedDict, total=False):
    media: List[MediaFile]

class Message(TypedDict, total=False):
    body_text: str
    caption: str
    conversation_id: str
    direction: str
    is_failed: bool
    media_file_id: str
    media_file_name: str
    media_mime_type: str
    media_url: str
    message_id: str
    meta_error_code: int
    msg_type: str
    origin: str
    phone_number_id: str
    sent_at: int
    status: str
    wamid: str

class MessageListResponse(TypedDict, total=False):
    messages: List[Message]

class MessageSearchResponse(TypedDict, total=False):
    query: str
    results: List[Message]

class OnboardingLinkRequest(TypedDict, total=False):
    mode: str
    ttl_secs: int

class OnboardingLinkResponse(TypedDict, total=False):
    expires_at: int
    lines_connected: int
    onboarding_url: str
    plan_active: bool

class PrepareMediaUploadRequest(TypedDict, total=False):
    file_name: str
    kind: str
    mime_type: str
    phone_number_id: str
    sha256: str
    size: int
    upload_target: str

class PrepareMediaUploadResponse(TypedDict, total=False):
    direct_headers: Dict[str, str]
    direct_upload_url: str
    expires_at: int
    expires_in_secs: int
    headers: Dict[str, str]
    method: str
    upload_id: str
    upload_target: str
    upload_url: str

class ReplyDraft(TypedDict, total=False):
    body_text: str
    conversation_id: str
    created_at: int
    draft_id: str
    phone_number_id: str
    source: str
    status: str
    to: str

class SendMessageRequest(TypedDict, total=False):
    audio: MediaAttachmentRef
    contacts: List[Dict[str, Any]]
    document: MediaAttachmentRef
    image: MediaAttachmentRef
    interactive: Dict[str, Any]
    location: SendMessageRequestLocation
    reaction: SendMessageRequestReaction
    recipient: str
    reply_to_wamid: str
    sticker: MediaAttachmentRef
    template: Dict[str, Any]
    text: SendMessageRequestText
    to: str
    type: str
    video: MediaAttachmentRef

class SendMessageRequestLocation(TypedDict, total=False):
    address: str
    latitude: float
    longitude: float
    name: str

class SendMessageRequestReaction(TypedDict, total=False):
    emoji: str
    message_id: str

class SendMessageRequestText(TypedDict, total=False):
    body: str
    preview_url: bool

class SendMessageResponse(TypedDict, total=False):
    conversation_id: str
    cursor_seq: int
    message_id: str
    wamid: str

class SendStickerComboRequest(TypedDict, total=False):
    """Send a 512x512 WebP sticker followed immediately by an audio clip or voice note as two consecutive WhatsApp messages."""
    audio_file_id: str
    recipient: str
    reply_to_wamid: str
    sticker_file_id: str
    to: str
    voice: bool

class SendStickerComboResponse(TypedDict, total=False):
    audio: SendMessageResponse
    audio_error: str
    mode: str
    partial: bool
    sticker: SendMessageResponse

class SignedMediaUrlResponse(TypedDict, total=False):
    direct_signed_url: str
    expires_at: int
    file_id: str
    signed_url: str

class StateEvent(TypedDict, total=False):
    created_at: int
    entity_id: str
    event_type: str
    line_id: str
    payload: Dict[str, Any]
    seq: int

class StateEventsResponse(TypedDict, total=False):
    cursor_seq: int
    events: List[StateEvent]
    since_seq: int

class SupportTicket(TypedDict, total=False):
    created_at: int
    phone_number_id: str
    pqr_type: str
    priority: str
    status: str
    support_ticket_id: str
    title: str
    updated_at: int

class SupportTicketListResponse(TypedDict, total=False):
    tickets: List[SupportTicket]

class Template(TypedDict, total=False):
    category: str
    components_json: str
    language: str
    messaging_account_id: str
    name: str
    status: str
    template_id: str

class TemplateListResponse(TypedDict, total=False):
    templates: List[Template]

class ToggleOveragesRequest(TypedDict, total=False):
    enabled: bool

class UpdateDisplayNameRequest(TypedDict, total=False):
    new_display_name: str

class UpdateWebhookRequest(TypedDict, total=False):
    """Update webhook destination, events, line_ids, signature format, custom secret, or pause/resume delivery via `enabled`."""
    enabled: bool
    events: List[str]
    line_ids: List[str]
    name: str
    signature_format: str
    signature_header: str
    signing_secret: str
    target_url: str

class UploadMediaFromUrlRequest(TypedDict, total=False):
    file_name: str
    kind: str
    mime_type: str
    phone_number_id: str
    sha256: str
    url: str

class UpsertContactRequest(TypedDict, total=False):
    bsuid: str
    phone_number_id: str
    profile_name: str
    wa_id: str

class WebhookEndpoint(TypedDict, total=False):
    created_at: int
    enabled: bool
    endpoint_id: str
    events: List[str]
    line_ids: List[str]
    name: str
    signature_format: str
    signature_header: str
    target_url: str

class WebhookEventsCatalog(TypedDict, total=False):
    events: List[WebhookEventsCatalogEvent]
    presets: List[WebhookEventsCatalogPreset]
    wildcards: List[WebhookEventsCatalogWildcard]

class WebhookEventsCatalogEvent(TypedDict, total=False):
    category: str
    description: str
    event_type: str

class WebhookEventsCatalogPreset(TypedDict, total=False):
    events: List[str]
    id: str
    label: str

class WebhookEventsCatalogWildcard(TypedDict, total=False):
    category: str
    description: str
    pattern: str

class WebhookListResponse(TypedDict, total=False):
    webhooks: List[WebhookEndpoint]
