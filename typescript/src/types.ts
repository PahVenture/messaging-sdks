// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

export type JsonObject = Record<string, unknown>;

export type WebhookSignatureFormat = "pvm" | "stripe" | "standard_webhooks" | "github" | "bearer";

export interface ClientOptions {
  /** Workspace API key (`pvm_...`) or OAuth 2.1 access token. Optional for public endpoints like `workspace.getHealth()`. */
  apiKey?: string;
  /** API base URL. Defaults to `https://messaging.pahventure.com`. */
  baseUrl?: string;
  /** Request timeout in milliseconds. Defaults to 30000 (30s). */
  timeoutMs?: number;
  /** Custom fetch implementation (defaults to global `fetch`). */
  fetch?: typeof globalThis.fetch;
  /** Additional HTTP headers sent on every API request. */
  headers?: Record<string, string>;
}

export interface RequestOptions {
  /** Optional AbortSignal for per-request cancellation. */
  signal?: AbortSignal;
  /** Optional extra headers merged into this request. */
  headers?: Record<string, string>;
}

export interface UploadFileInput {
  fileName: string;
  mimeType: string;
  kind: "image" | "video" | "audio" | "document" | "sticker";
  phoneNumberId?: string;
  uploadTarget?: "auto" | "storage" | "direct";
}

export interface AddSupportCommentRequest {
  body: string;
  file_ids?: Array<string>;
}

export interface BillingCheckoutRequest {
  apply_launch_promo?: boolean;
  cycle?: "monthly" | "annual";
  kind?: "subscription" | "payg";
  plan_id?: "starter" | "pro" | "scale";
  topup_usd?: 5 | 10 | 25 | 50;
}

export interface CloseSupportTicketRequest {
  note?: string;
  resolution?: "resolved" | "closed";
}

export interface CompatibilityCheckRequest {
  ai_client?: "claude" | "chatgpt" | "custom_mcp" | "api";
  country_code?: string;
  monthly_messages_est?: number;
  needs_groups?: boolean;
  use_case?: "ai_assistant" | "developer_api" | "saas_multi_tenant";
  whatsapp_app_type?: "business_app" | "cloud_api" | "personal";
  whatsapp_version_ok?: boolean;
}

export interface Contact {
  blocked?: boolean;
  bsuid?: string;
  contact_id?: string;
  phone_number_id?: string;
  profile_name?: string;
  updated_at?: number;
  username?: string;
  wa_id?: string;
}

export interface ContactListResponse {
  contacts?: Array<Contact>;
}

export interface Conversation {
  contact_id?: string;
  conversation_id?: string;
  last_actor?: string;
  last_message_at?: number;
  phone_number_id?: string;
  service_window_expires_at?: number;
  unread_count?: number;
}

export interface ConversationListResponse {
  conversations?: Array<Conversation>;
}

export interface CreateApiKeyRequest {
  allowed_line_ids?: Array<string>;
  name: string;
  scopes?: Array<string>;
}

export interface CreatedWebhookResponse {
  created_at?: number;
  effective_signature_header?: string;
  enabled?: boolean;
  endpoint_id?: string;
  events?: Array<string>;
  line_ids?: Array<string>;
  name?: string;
  signature_format?: string;
  signature_header?: string;
  signing_secret?: string;
  target_url?: string;
}

export interface CreateReplyDraftRequest {
  body: string;
  conversation_id?: string;
  phone_number_id: string;
  recipient?: string;
  reply_to_wamid?: string;
  to?: string;
}

export interface CreateSaasConnectSessionRequest {
  customer_name?: string;
  expires_in_hours?: number;
  /** Your SaaS tenant or end-customer identifier */
  external_ref: string;
  mode?: "coexistence" | "cloud_api";
  redirect_url?: string;
  webhook_url?: string;
}

export interface CreateSupportTicketRequest {
  client_name?: string;
  conversation_id?: string;
  cursor_seq?: number;
  description: string;
  file_id?: string;
  file_ids?: Array<string>;
  idempotency_key?: string;
  impact?: string;
  incident_timestamp?: string;
  mcp_tool?: string;
  message_id?: string;
  meta_error_code?: number;
  meta_error_message?: string;
  phone_number_id?: string;
  pqr_type?: "peticion" | "queja" | "reclamo" | "bug" | "facturacion";
  priority?: "urgent" | "high" | "medium" | "low";
  severity?: string;
  template_name?: string;
  title: string;
  wamid?: string;
}

export interface CreateTemplateRequest {
  category: "UTILITY" | "MARKETING" | "AUTHENTICATION";
  components: Array<Record<string, unknown>>;
  /** Optional library file_id for IMAGE, VIDEO, or DOCUMENT template header */
  header_file_id?: string;
  language: string;
  name: string;
}

/** Register a signed HTTPS outbound webhook endpoint. Supported signature_format modes: `pvm` (default), `stripe`, `standard_webhooks`, `github`, and `bearer`. */
export interface CreateWebhookRequest {
  enabled?: boolean;
  /** Event types or category wildcards (inspect GET /v1/webhooks/events). */
  events?: Array<string>;
  /** Optional WhatsApp phone_number_id allowlist (omit or pass [] for all lines). */
  line_ids?: Array<string>;
  name: string;
  signature_format?: "pvm" | "stripe" | "standard_webhooks" | "github" | "bearer";
  /** Optional custom signature header name for pvm/stripe/github */
  signature_header?: string;
  /** Optional receiver-defined signing secret or Bearer token. Auto-generated if omitted. */
  signing_secret?: string;
  /** Public HTTPS destination URL (SSRF-protected) */
  target_url: string;
}

export interface DeliveryModeRequest {
  delivery_mode: "full_memory" | "direct_relay";
}

export interface DraftListResponse {
  drafts?: Array<ReplyDraft>;
}

export interface ErrorResponse {
  error?: string;
  message?: string;
  request_id?: string;
}

export interface FinalizedMediaResponse {
  byte_len?: number;
  direct_signed_download_url?: string;
  download_url_expires_at?: number;
  file_id?: string;
  file_name?: string;
  kind?: string;
  mime_type?: string;
  ok?: boolean;
  sha256?: string;
  signed_download_url?: string;
  upload_id?: string;
}

export interface HealthResponse {
  ok?: boolean;
  service?: string;
  status?: string;
}

export interface Line {
  delivery_mode?: "full_memory" | "direct_relay";
  display_phone_number?: string;
  messaging_account_id?: string;
  meta_status?: string;
  mps_limit?: number;
  onboarding_mode?: string;
  phone_number_id?: string;
  quality_rating?: string;
  registration_state?: string;
  verified_name?: string;
}

export interface LineListResponse {
  lines?: Array<Line>;
}

export interface MarkReadRequest {
  typing_indicator?: boolean;
}

export interface MediaAttachmentRef {
  caption?: string;
  /** Reusable workspace media library file_id (fil_...) */
  file_id?: string;
  filename?: string;
  /** Direct Meta media ID */
  id?: string;
  /** Public HTTPS media link */
  link?: string;
  /** Optional signed upload_id (upl_...) auto-finalized before sending */
  upload_id?: string;
  voice?: boolean;
}

export interface MediaFile {
  /** True when an inspected WebP sticker is animated */
  animated?: boolean;
  byte_len?: number;
  created_at?: number;
  /** Total animation duration in milliseconds for an animated WebP sticker */
  duration_ms?: number;
  file_id?: string;
  file_name?: string;
  /** Frame count for an inspected WebP sticker */
  frame_count?: number;
  /** Media height in pixels when inspected (e.g. 512 for stickers) */
  height?: number;
  kind?: "image" | "video" | "audio" | "document" | "sticker";
  mime_type?: string;
  phone_number_id?: string;
  preview_url?: string;
  sha256?: string;
  status?: string;
  /** Media width in pixels when inspected (e.g. 512 for stickers) */
  width?: number;
}

export interface MediaListResponse {
  media?: Array<MediaFile>;
}

export interface Message {
  body_text?: string;
  caption?: string;
  conversation_id?: string;
  direction?: "inbound" | "outbound";
  is_failed?: boolean;
  media_file_id?: string;
  media_file_name?: string;
  media_mime_type?: string;
  media_url?: string;
  message_id?: string;
  meta_error_code?: number;
  msg_type?: string;
  origin?: string;
  phone_number_id?: string;
  sent_at?: number;
  status?: string;
  wamid?: string;
}

export interface MessageListResponse {
  messages?: Array<Message>;
}

export interface MessageSearchResponse {
  query?: string;
  results?: Array<Message>;
}

export interface OnboardingLinkRequest {
  mode?: "coexistence" | "cloud_api";
  ttl_secs?: number;
}

export interface OnboardingLinkResponse {
  expires_at?: number;
  lines_connected?: number;
  onboarding_url?: string;
  plan_active?: boolean;
}

export interface PrepareMediaUploadRequest {
  file_name: string;
  kind: "image" | "video" | "audio" | "document" | "sticker";
  mime_type: string;
  phone_number_id?: string;
  /** Optional 64-char hex SHA-256 checksum verified on finalize */
  sha256?: string;
  /** Exact byte size (up to 5 MB image, 16 MB video/audio, 100 MB document, 500 KB animated WebP sticker) */
  size: number;
  /** Upload destination: `auto` (default, presigned cloud storage URL compatible with restricted sandboxes), `storage`, or `direct` (first-party upload URL) */
  upload_target?: "auto" | "storage" | "direct";
}

export interface PrepareMediaUploadResponse {
  direct_headers?: Record<string, string>;
  direct_upload_url?: string;
  expires_at?: number;
  expires_in_secs?: number;
  headers?: Record<string, string>;
  method?: string;
  upload_id?: string;
  upload_target?: string;
  upload_url?: string;
}

export interface ReplyDraft {
  body_text?: string;
  conversation_id?: string;
  created_at?: number;
  draft_id?: string;
  phone_number_id?: string;
  source?: string;
  status?: "pending" | "approved" | "rejected";
  to?: string;
}

export interface SendMessageRequest {
  audio?: MediaAttachmentRef;
  contacts?: Array<Record<string, unknown>>;
  document?: MediaAttachmentRef;
  image?: MediaAttachmentRef;
  interactive?: Record<string, unknown>;
  location?: SendMessageRequestLocation;
  reaction?: SendMessageRequestReaction;
  /** Optional WhatsApp Business-Scoped User ID (BSUID) */
  recipient?: string;
  reply_to_wamid?: string;
  sticker?: MediaAttachmentRef;
  template?: Record<string, unknown>;
  text?: SendMessageRequestText;
  /** Recipient phone in E.164 digits (e.g. 573001234567) */
  to?: string;
  type: "text" | "image" | "video" | "audio" | "document" | "sticker" | "location" | "contacts" | "reaction" | "interactive" | "template";
  video?: MediaAttachmentRef;
}

export interface SendMessageRequestLocation {
  address?: string;
  latitude?: number;
  longitude?: number;
  name?: string;
}

export interface SendMessageRequestReaction {
  emoji?: string;
  message_id?: string;
}

export interface SendMessageRequestText {
  body?: string;
  preview_url?: boolean;
}

export interface SendMessageResponse {
  conversation_id?: string;
  cursor_seq?: number;
  message_id?: string;
  wamid?: string;
}

/** Send a 512x512 WebP sticker followed immediately by an audio clip or voice note as two consecutive WhatsApp messages. */
export interface SendStickerComboRequest {
  /** Library file_id of a stored WhatsApp-compatible audio clip */
  audio_file_id: string;
  /** Optional WhatsApp Business-Scoped User ID (BSUID; mutually exclusive with to) */
  recipient?: string;
  /** Optional wamid to quote on the sticker message */
  reply_to_wamid?: string;
  /** Library file_id of a stored 512x512 image/webp sticker (static or animated) */
  sticker_file_id: string;
  /** Recipient phone in E.164 digits (mutually exclusive with recipient) */
  to?: string;
  /** Send the audio as a voice note (requires audio/ogg Opus or audio/opus). Defaults to true for audio/ogg and audio/opus, otherwise false. */
  voice?: boolean;
}

export interface SendStickerComboResponse {
  audio?: SendMessageResponse;
  /** Error detail when partial is true; null when both messages succeeded */
  audio_error?: string;
  /** Delivery mode identifier */
  mode: "two_message_combo";
  /** True when the sticker succeeded but the follow-up audio message failed */
  partial: boolean;
  sticker?: SendMessageResponse;
}

export interface SignedMediaUrlResponse {
  direct_signed_url?: string;
  expires_at?: number;
  file_id?: string;
  signed_url?: string;
}

export interface StateEvent {
  created_at?: number;
  entity_id?: string;
  event_type?: string;
  line_id?: string;
  payload?: Record<string, unknown>;
  seq?: number;
}

export interface StateEventsResponse {
  cursor_seq?: number;
  events?: Array<StateEvent>;
  since_seq?: number;
}

export interface SupportTicket {
  created_at?: number;
  phone_number_id?: string;
  pqr_type?: string;
  priority?: string;
  status?: string;
  support_ticket_id?: string;
  title?: string;
  updated_at?: number;
}

export interface SupportTicketListResponse {
  tickets?: Array<SupportTicket>;
}

export interface Template {
  category?: string;
  components_json?: string;
  language?: string;
  messaging_account_id?: string;
  name?: string;
  status?: string;
  template_id?: string;
}

export interface TemplateListResponse {
  templates?: Array<Template>;
}

export interface ToggleOveragesRequest {
  enabled: boolean;
}

export interface UpdateDisplayNameRequest {
  /** Requested WhatsApp Business display name submitted for Meta verification (up to 10 changes per 30 days) */
  new_display_name: string;
}

/** Update webhook destination, events, line_ids, signature format, custom secret, or pause/resume delivery via `enabled`. */
export interface UpdateWebhookRequest {
  enabled?: boolean;
  events?: Array<string>;
  line_ids?: Array<string>;
  name?: string;
  signature_format?: "pvm" | "stripe" | "standard_webhooks" | "github" | "bearer";
  signature_header?: string;
  signing_secret?: string;
  target_url?: string;
}

export interface UploadMediaFromUrlRequest {
  file_name?: string;
  kind: "image" | "video" | "audio" | "document" | "sticker";
  /** Optional MIME type override (inferred from remote Content-Type or URL path when omitted) */
  mime_type?: string;
  phone_number_id?: string;
  /** Optional 64-char hex SHA-256 digest verified after server-side download */
  sha256?: string;
  /** Public or presigned HTTPS URL to fetch server-side (up to 25 MB; SSRF-protected across redirects) */
  url: string;
}

export interface UpsertContactRequest {
  bsuid?: string;
  phone_number_id: string;
  profile_name?: string;
  wa_id?: string;
}

export interface WebhookEndpoint {
  created_at?: number;
  enabled?: boolean;
  endpoint_id?: string;
  events?: Array<string>;
  line_ids?: Array<string>;
  name?: string;
  signature_format?: "pvm" | "stripe" | "standard_webhooks" | "github" | "bearer";
  signature_header?: string;
  target_url?: string;
}

export interface WebhookEventsCatalog {
  events?: Array<WebhookEventsCatalogEvent>;
  presets?: Array<WebhookEventsCatalogPreset>;
  wildcards?: Array<WebhookEventsCatalogWildcard>;
}

export interface WebhookEventsCatalogEvent {
  category?: string;
  description?: string;
  event_type?: string;
}

export interface WebhookEventsCatalogPreset {
  events?: Array<string>;
  id?: string;
  label?: string;
}

export interface WebhookEventsCatalogWildcard {
  category?: string;
  description?: string;
  pattern?: string;
}

export interface WebhookListResponse {
  webhooks?: Array<WebhookEndpoint>;
}
