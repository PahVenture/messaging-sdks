// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
import type {
  ClientOptions,
  RequestOptions,
  UploadFileInput,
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
} from './types.js';
import { verifyWebhookSignature, type VerifyWebhookOptions } from './webhooks.js';

export const DEFAULT_BASE_URL = "https://messaging.pahventure.com";

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', copy);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export class PahVentureApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly requestId?: string;
  public readonly details?: unknown;

  constructor(message: string, status: number, code: string, requestId?: string, details?: unknown) {
    super(message);
    this.name = 'PahVentureApiError';
    this.status = status;
    this.code = code;
    this.requestId = requestId;
    this.details = details;
  }
}

interface InternalRequest {
  method: string;
  path: string;
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  options?: RequestOptions;
}

class HttpTransport {
  private readonly apiKey?: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof globalThis.fetch;
  private readonly defaultHeaders: Record<string, string>;

  constructor(options: ClientOptions = {}) {
    this.apiKey = options.apiKey;
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
    this.timeoutMs = options.timeoutMs ?? 30_000;
    this.fetchImpl = options.fetch ?? globalThis.fetch;
    this.defaultHeaders = { ...(options.headers ?? {}) };
  }

  private buildUrl(path: string, query?: Record<string, string | number | boolean | undefined>): string {
    const url = new URL(`${this.baseUrl}${path}`);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null) {
          url.searchParams.set(k, String(v));
        }
      }
    }
    return url.toString();
  }

  private buildSignal(userSignal?: AbortSignal): { signal: AbortSignal; cleanup: () => void } {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error(`Request timed out after ${this.timeoutMs}ms`)), this.timeoutMs);
    const onAbort = () => controller.abort(userSignal?.reason);
    if (userSignal) {
      if (userSignal.aborted) controller.abort(userSignal.reason);
      else userSignal.addEventListener('abort', onAbort, { once: true });
    }
    return {
      signal: controller.signal,
      cleanup: () => {
        clearTimeout(timer);
        if (userSignal) userSignal.removeEventListener('abort', onAbort);
      },
    };
  }

  private buildHeaders(hasJsonBody: boolean, extra?: Record<string, string>): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'User-Agent': 'pahventure-messaging-ts/0.1.0',
      ...this.defaultHeaders,
      ...(extra ?? {}),
    };
    if (this.apiKey && !Object.keys(headers).some((k) => k.toLowerCase() === 'authorization')) {
      headers.Authorization = `Bearer ${this.apiKey}`;
    }
    if (hasJsonBody) {
      headers['Content-Type'] = 'application/json';
    }
    return headers;
  }

  private buildApiError(res: Response, text: string, defaultCode?: string): PahVentureApiError {
    let parsed: unknown = undefined;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = text;
      }
    }
    const errObj = typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {};
    const message =
      (typeof errObj.message === 'string' && errObj.message) ||
      (typeof errObj.error === 'string' && errObj.error) ||
      (typeof parsed === 'string' && parsed) ||
      `HTTP ${res.status}${res.statusText ? ` ${res.statusText}` : ''}`;
    const code = (typeof errObj.error === 'string' && errObj.error) || defaultCode || `http_${res.status}`;
    const requestId =
      (typeof errObj.request_id === 'string' ? errObj.request_id : undefined) ??
      res.headers.get('x-request-id') ??
      undefined;
    return new PahVentureApiError(message, res.status, code, requestId, parsed);
  }

  async request<T>(req: InternalRequest): Promise<T> {
    const url = this.buildUrl(req.path, req.query);
    const hasBody = req.body !== undefined;
    const { signal, cleanup } = this.buildSignal(req.options?.signal);
    try {
      const res = await this.fetchImpl(url, {
        method: req.method,
        headers: this.buildHeaders(hasBody, req.options?.headers),
        body: hasBody ? JSON.stringify(req.body) : undefined,
        signal,
      });
      const text = await res.text();
      if (!res.ok) {
        throw this.buildApiError(res, text);
      }
      let parsed: unknown = undefined;
      if (text) {
        try {
          parsed = JSON.parse(text);
        } catch {
          parsed = text;
        }
      }
      return (parsed ?? {}) as T;
    } finally {
      cleanup();
    }
  }

  async requestBinary(req: InternalRequest): Promise<Uint8Array> {
    const url = this.buildUrl(req.path, req.query);
    const { signal, cleanup } = this.buildSignal(req.options?.signal);
    try {
      const headers = this.buildHeaders(false, req.options?.headers);
      headers.Accept = '*/*';
      const res = await this.fetchImpl(url, { method: req.method, headers, signal });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw this.buildApiError(res, text);
      }
      return new Uint8Array(await res.arrayBuffer());
    } finally {
      cleanup();
    }
  }

  async uploadRaw(
    url: string,
    method: string,
    bytes: Uint8Array,
    headers: Record<string, string>,
    options?: RequestOptions,
  ): Promise<void> {
    const { signal, cleanup } = this.buildSignal(options?.signal);
    try {
      const body = new Uint8Array(bytes.byteLength);
      body.set(bytes);
      const res = await this.fetchImpl(url, {
        method,
        headers,
        body,
        signal,
      });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw this.buildApiError(res, text, 'media_upload_failed');
      }
    } finally {
      cleanup();
    }
  }
}

export class LinesResource {
  constructor(private readonly transport: HttpTransport) {}

  /** List connected WhatsApp Business lines (unlimited lines, $0/line) including `delivery_mode` */
  async list(options?: RequestOptions): Promise<LineListResponse> {
    return this.transport.request<LineListResponse>({
      method: 'GET',
      path: '/v1/lines',
      options,
    });
  }

  /** Coexistence device sync progress (contacts & 6-month history) */
  async getSyncState(options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'GET',
      path: '/v1/lines/sync-state',
      options,
    });
  }

  /** Configure conversational automation (slash commands & ice breakers) */
  async configureAutomation(phoneNumberId: string, body: Record<string, unknown>, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/automation`,
      body,
      options,
    });
  }

  /** Switch line between `full_memory` and `direct_relay` */
  async setDeliveryMode(phoneNumberId: string, body: DeliveryModeRequest, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/delivery-mode`,
      body,
      options,
    });
  }

  /** Get WhatsApp Business Display Name verification and re-registration status */
  async getDisplayNameStatus(phoneNumberId: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'GET',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/display-name`,
      options,
    });
  }

  /** Request a WhatsApp Business Display Name change via Meta verification */
  async updateDisplayName(phoneNumberId: string, body: UpdateDisplayNameRequest, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/display-name`,
      body,
      options,
    });
  }

  /** Get WhatsApp Business Profile (about, address, description, email, profile photo, websites, vertical) */
  async getBusinessProfile(phoneNumberId: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'GET',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/profile`,
      options,
    });
  }

  /** Update WhatsApp Business Profile fields including optional `profile_picture_file_id` */
  async updateBusinessProfile(phoneNumberId: string, body: Record<string, unknown>, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/profile`,
      body,
      options,
    });
  }

  /** List WhatsApp QR codes & short links */
  async listQrCodes(phoneNumberId: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'GET',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/qr-codes`,
      options,
    });
  }

  /** Create QR code */
  async createQrCode(phoneNumberId: string, body: Record<string, unknown>, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/qr-codes`,
      body,
      options,
    });
  }

  /** Delete QR code */
  async deleteQrCode(phoneNumberId: string, code: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'DELETE',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/qr-codes/${encodeURIComponent(String(code))}`,
      options,
    });
  }

  /** Trigger Coexistence contacts/history sync within 24h window */
  async triggerCoexistenceSync(phoneNumberId: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/sync`,
      options,
    });
  }
}

export class MessagesResource {
  constructor(private readonly transport: HttpTransport) {}

  /** Send a WhatsApp message (text, reply, media, sticker, location, contacts, reaction, interactive, template) */
  async send(phoneNumberId: string, body: SendMessageRequest, options?: RequestOptions): Promise<SendMessageResponse> {
    return this.transport.request<SendMessageResponse>({
      method: 'POST',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/messages`,
      body,
      options,
    });
  }

  /** Send a 512x512 WebP sticker followed by an audio clip or voice note (two-message combo) */
  async sendStickerCombo(phoneNumberId: string, body: SendStickerComboRequest, options?: RequestOptions): Promise<SendStickerComboResponse> {
    return this.transport.request<SendStickerComboResponse>({
      method: 'POST',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/messages/sticker-combo`,
      body,
      options,
    });
  }

  /** Mark message as read with optional typing indicator */
  async markRead(phoneNumberId: string, wamid: string, body?: MarkReadRequest, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/messages/${encodeURIComponent(String(wamid))}/read`,
      body,
      options,
    });
  }
  /** Convenience helper: send a WhatsApp text message. */
  async sendText(
    phoneNumberId: string,
    to: string,
    body: string,
    extra?: { previewUrl?: boolean; replyToWamid?: string; recipient?: string },
    options?: RequestOptions,
  ): Promise<SendMessageResponse> {
    return this.send(
      phoneNumberId,
      {
        to,
        recipient: extra?.recipient,
        reply_to_wamid: extra?.replyToWamid,
        type: 'text',
        text: { body, preview_url: extra?.previewUrl },
      },
      options,
    );
  }

  /** Convenience helper: send an approved WhatsApp template message. */
  async sendTemplate(
    phoneNumberId: string,
    to: string,
    template: Record<string, unknown>,
    options?: RequestOptions,
  ): Promise<SendMessageResponse> {
    return this.send(phoneNumberId, { to, type: 'template', template }, options);
  }

  /** Convenience helper: send an image, video, audio, document, or sticker by file_id, upload_id, or HTTPS link. */
  async sendMedia(
    phoneNumberId: string,
    to: string,
    kind: 'image' | 'video' | 'audio' | 'document' | 'sticker',
    attachment: MediaAttachmentRef,
    options?: RequestOptions,
  ): Promise<SendMessageResponse> {
    return this.send(phoneNumberId, { to, type: kind, [kind]: attachment }, options);
  }

  /** Convenience helper: send a 512x512 WebP sticker. */
  async sendSticker(
    phoneNumberId: string,
    to: string,
    attachment: MediaAttachmentRef,
    options?: RequestOptions,
  ): Promise<SendMessageResponse> {
    return this.sendMedia(phoneNumberId, to, 'sticker', attachment, options);
  }

  /** Convenience helper: react to an existing WhatsApp message with an emoji. */
  async sendReaction(
    phoneNumberId: string,
    to: string,
    messageId: string,
    emoji: string,
    options?: RequestOptions,
  ): Promise<SendMessageResponse> {
    return this.send(
      phoneNumberId,
      { to, type: 'reaction', reaction: { message_id: messageId, emoji } },
      options,
    );
  }
}

export class ConversationsResource {
  constructor(private readonly transport: HttpTransport) {}

  /** List conversations with unread counts and 24h service windows */
  async list(options?: RequestOptions): Promise<ConversationListResponse> {
    return this.transport.request<ConversationListResponse>({
      method: 'GET',
      path: '/v1/conversations',
      options,
    });
  }

  /** List conversation message history including inline signed sticker and media URLs */
  async listMessages(conversationId: string, options?: RequestOptions): Promise<MessageListResponse> {
    return this.transport.request<MessageListResponse>({
      method: 'GET',
      path: `/v1/conversations/${encodeURIComponent(String(conversationId))}/messages`,
      options,
    });
  }

  /** Full-text message search */
  async searchMessages(query: { q: string }, options?: RequestOptions): Promise<MessageSearchResponse> {
    return this.transport.request<MessageSearchResponse>({
      method: 'GET',
      path: '/v1/messages/search',
      query: query ? {
        "q": query.q,
      } : undefined,
      options,
    });
  }
}

export class ContactsResource {
  constructor(private readonly transport: HttpTransport) {}

  /** List WhatsApp contacts */
  async list(options?: RequestOptions): Promise<ContactListResponse> {
    return this.transport.request<ContactListResponse>({
      method: 'GET',
      path: '/v1/contacts',
      options,
    });
  }

  /** Create or update contact */
  async upsert(body: UpsertContactRequest, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: '/v1/contacts',
      body,
      options,
    });
  }

  /** Block WhatsApp users */
  async blockUsers(phoneNumberId: string, body: Record<string, unknown>, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/block-users`,
      body,
      options,
    });
  }

  /** Unblock WhatsApp users */
  async unblockUsers(phoneNumberId: string, body: Record<string, unknown>, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'DELETE',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/block-users`,
      body,
      options,
    });
  }
}

export class MediaResource {
  constructor(private readonly transport: HttpTransport) {}

  /** List stored media files and 512x512 WebP stickers (includes ready-to-render preview_url) */
  async list(options?: RequestOptions): Promise<MediaListResponse> {
    return this.transport.request<MediaListResponse>({
      method: 'GET',
      path: '/v1/media',
      options,
    });
  }

  /** Import a media file (up to 25 MB) directly from a public or presigned HTTPS URL server-side with SSRF, WhatsApp, and quota validation */
  async uploadFromUrl(body: UploadMediaFromUrlRequest, options?: RequestOptions): Promise<FinalizedMediaResponse> {
    return this.transport.request<FinalizedMediaResponse>({
      method: 'POST',
      path: '/v1/media/from-url',
      body,
      options,
    });
  }

  /** Step 1: Prepare a signed large-media upload session (up to 16 MB video/audio, 5 MB image, 100 MB document) */
  async prepareUpload(body: PrepareMediaUploadRequest, options?: RequestOptions): Promise<PrepareMediaUploadResponse> {
    return this.transport.request<PrepareMediaUploadResponse>({
      method: 'POST',
      path: '/v1/media/uploads/prepare',
      body,
      options,
    });
  }

  /** Step 3: Verify SHA-256 & WhatsApp constraints, register reusable file_id, and return signed download URL */
  async finalizeUpload(uploadId: string, options?: RequestOptions): Promise<FinalizedMediaResponse> {
    return this.transport.request<FinalizedMediaResponse>({
      method: 'POST',
      path: `/v1/media/uploads/${encodeURIComponent(String(uploadId))}/finalize`,
      options,
    });
  }

  /** Stream download of stored media or sticker */
  async download(fileId: string, options?: RequestOptions): Promise<Uint8Array> {
    return this.transport.requestBinary({
      method: 'GET',
      path: `/v1/media/${encodeURIComponent(String(fileId))}`,
      options,
    });
  }

  /** Generate a short-lived streaming signed download URL */
  async getSignedUrl(fileId: string, query?: { ttlSecs?: number }, options?: RequestOptions): Promise<SignedMediaUrlResponse> {
    return this.transport.request<SignedMediaUrlResponse>({
      method: 'GET',
      path: `/v1/media/${encodeURIComponent(String(fileId))}/signed-url`,
      query: query ? {
        "ttl_secs": query.ttlSecs,
      } : undefined,
      options,
    });
  }
  /**
   * High-level 3-step media upload: computes SHA-256, calls `prepareUpload`, uploads bytes
   * to the signed URL, and calls `finalizeUpload` returning a ready-to-send `file_id`.
   */
  async uploadFile(
    bytes: Uint8Array,
    input: UploadFileInput,
    options?: RequestOptions,
  ): Promise<FinalizedMediaResponse> {
    const sha256 = await sha256Hex(bytes);
    const prepared = await this.prepareUpload(
      {
        file_name: input.fileName,
        mime_type: input.mimeType,
        size: bytes.byteLength,
        kind: input.kind,
        phone_number_id: input.phoneNumberId,
        sha256,
        upload_target: input.uploadTarget ?? 'auto',
      },
      options,
    );
    if (!prepared.upload_url || !prepared.upload_id) {
      throw new PahVentureApiError('Invalid prepareUpload response: missing upload_url or upload_id', 500, 'invalid_upload_session');
    }
    const uploadHeaders: Record<string, string> = {
      ...(prepared.headers ?? {}),
    };
    if (!Object.keys(uploadHeaders).some((k) => k.toLowerCase() === 'content-type')) {
      uploadHeaders['Content-Type'] = input.mimeType;
    }
    await this.transport.uploadRaw(prepared.upload_url, prepared.method ?? 'PUT', bytes, uploadHeaders, options);
    return this.finalizeUpload(prepared.upload_id, options);
  }
}

export class TemplatesResource {
  constructor(private readonly transport: HttpTransport) {}

  /** Prepare a media file as a WhatsApp template header */
  async createMediaHeaderHandle(phoneNumberId: string, fileId: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/media/${encodeURIComponent(String(fileId))}/header-handle`,
      options,
    });
  }

  /** Create a WhatsApp message template */
  async create(phoneNumberId: string, body: CreateTemplateRequest, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/templates`,
      body,
      options,
    });
  }

  /** Sync WhatsApp message templates */
  async sync(phoneNumberId: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/templates/sync`,
      options,
    });
  }

  /** Delete a WhatsApp message template */
  async delete(phoneNumberId: string, name: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'DELETE',
      path: `/v1/lines/${encodeURIComponent(String(phoneNumberId))}/templates/${encodeURIComponent(String(name))}`,
      options,
    });
  }

  /** List synchronized message templates */
  async list(options?: RequestOptions): Promise<TemplateListResponse> {
    return this.transport.request<TemplateListResponse>({
      method: 'GET',
      path: '/v1/templates',
      options,
    });
  }
}

export class DraftsResource {
  constructor(private readonly transport: HttpTransport) {}

  /** List Human-Approval AI Reply Drafts */
  async list(query?: { status?: string }, options?: RequestOptions): Promise<DraftListResponse> {
    return this.transport.request<DraftListResponse>({
      method: 'GET',
      path: '/v1/drafts',
      query: query ? {
        "status": query.status,
      } : undefined,
      options,
    });
  }

  /** Stage an AI reply draft for human approval before sending on WhatsApp */
  async create(body: CreateReplyDraftRequest, options?: RequestOptions): Promise<ReplyDraft> {
    return this.transport.request<ReplyDraft>({
      method: 'POST',
      path: '/v1/drafts',
      body,
      options,
    });
  }

  /** Approve and immediately send a pending AI reply draft on WhatsApp */
  async approve(draftId: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/drafts/${encodeURIComponent(String(draftId))}/approve`,
      options,
    });
  }

  /** Reject a pending AI reply draft without sending */
  async reject(draftId: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/drafts/${encodeURIComponent(String(draftId))}/reject`,
      options,
    });
  }
}

export class WebhooksResource {
  constructor(private readonly transport: HttpTransport) {}

  /** List outbound webhook endpoints (including subscribed events, line_ids, signature_format, and enabled state) */
  async list(options?: RequestOptions): Promise<WebhookListResponse> {
    return this.transport.request<WebhookListResponse>({
      method: 'GET',
      path: '/v1/webhooks',
      options,
    });
  }

  /** Create signed outbound webhook endpoint with event and line filtering */
  async create(body: CreateWebhookRequest, options?: RequestOptions): Promise<CreatedWebhookResponse> {
    return this.transport.request<CreatedWebhookResponse>({
      method: 'POST',
      path: '/v1/webhooks',
      body,
      options,
    });
  }

  /** Inspect deduplicated outbound webhook delivery history */
  async listDeliveries(query?: { endpointId?: string; limit?: number }, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'GET',
      path: '/v1/webhooks/deliveries',
      query: query ? {
        "endpoint_id": query.endpointId,
        "limit": query.limit,
      } : undefined,
      options,
    });
  }

  /** List all valid outbound webhook event types, category wildcards, and curated presets */
  async listEvents(options?: RequestOptions): Promise<WebhookEventsCatalog> {
    return this.transport.request<WebhookEventsCatalog>({
      method: 'GET',
      path: '/v1/webhooks/events',
      options,
    });
  }

  /** Update outbound webhook endpoint (events, line_ids, signature_format, URL, secret, or enabled state) */
  async update(endpointId: string, body: UpdateWebhookRequest, options?: RequestOptions): Promise<WebhookEndpoint> {
    return this.transport.request<WebhookEndpoint>({
      method: 'PATCH',
      path: `/v1/webhooks/${encodeURIComponent(String(endpointId))}`,
      body,
      options,
    });
  }

  /** Delete outbound webhook endpoint */
  async delete(endpointId: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'DELETE',
      path: `/v1/webhooks/${encodeURIComponent(String(endpointId))}`,
      options,
    });
  }

  /** Rotate webhook signing_secret */
  async rotateSecret(endpointId: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/webhooks/${encodeURIComponent(String(endpointId))}/rotate-secret`,
      options,
    });
  }

  /** Send a signed test webhook event */
  async test(endpointId: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/webhooks/${encodeURIComponent(String(endpointId))}/test`,
      options,
    });
  }
  /** Verify an incoming webhook request signature in constant time. */
  verifySignature(options: VerifyWebhookOptions): boolean {
    return verifyWebhookSignature(options);
  }
}

export class OnboardingResource {
  constructor(private readonly transport: HttpTransport) {}

  /** List Third-Party SaaS end-customer connect sessions (`external_ref`) */
  async listConnectSessions(options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'GET',
      path: '/v1/onboarding/connect-sessions',
      options,
    });
  }

  /** Create a temporary Third-Party SaaS connect session URL bound to your `external_ref` */
  async createConnectSession(body: CreateSaasConnectSessionRequest, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: '/v1/onboarding/connect-sessions',
      body,
      options,
    });
  }

  /** Revoke an isolated Third-Party SaaS connect session */
  async revokeConnectSession(sessionId: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'DELETE',
      path: `/v1/onboarding/connect-sessions/${encodeURIComponent(String(sessionId))}`,
      options,
    });
  }

  /** Issue a short-lived single-use onboarding handoff URL to link a WhatsApp Business line */
  async createLink(body?: OnboardingLinkRequest, options?: RequestOptions): Promise<OnboardingLinkResponse> {
    return this.transport.request<OnboardingLinkResponse>({
      method: 'POST',
      path: '/v1/onboarding/link',
      body,
      options,
    });
  }
}

export class SupportResource {
  constructor(private readonly transport: HttpTransport) {}

  /** List support / PQR tickets isolated to the current workspace */
  async listTickets(query?: { status?: string; limit?: number }, options?: RequestOptions): Promise<SupportTicketListResponse> {
    return this.transport.request<SupportTicketListResponse>({
      method: 'GET',
      path: '/v1/support/tickets',
      query: query ? {
        "status": query.status,
        "limit": query.limit,
      } : undefined,
      options,
    });
  }

  /** Create a support / PQR ticket with idempotency_key, structured metadata, and optional file attachments */
  async createTicket(body: CreateSupportTicketRequest, options?: RequestOptions): Promise<SupportTicket> {
    return this.transport.request<SupportTicket>({
      method: 'POST',
      path: '/v1/support/tickets',
      body,
      options,
    });
  }

  /** Inspect a workspace support / PQR ticket with live status and public support comments */
  async getTicket(ticketId: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'GET',
      path: `/v1/support/tickets/${encodeURIComponent(String(ticketId))}`,
      options,
    });
  }

  /** Close an open, in_progress, or reopened support / PQR ticket */
  async closeTicket(ticketId: string, body?: CloseSupportTicketRequest, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/support/tickets/${encodeURIComponent(String(ticketId))}/close`,
      body,
      options,
    });
  }

  /** Add a customer comment and optional media library attachments to an existing support ticket */
  async addComment(ticketId: string, body: AddSupportCommentRequest, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/support/tickets/${encodeURIComponent(String(ticketId))}/comments`,
      body,
      options,
    });
  }

  /** Reopen a previously resolved or closed support / PQR ticket */
  async reopenTicket(ticketId: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: `/v1/support/tickets/${encodeURIComponent(String(ticketId))}/reopen`,
      options,
    });
  }
}

export class WorkspaceResource {
  constructor(private readonly transport: HttpTransport) {}

  /** Public service availability check */
  async getHealth(options?: RequestOptions): Promise<HealthResponse> {
    return this.transport.request<HealthResponse>({
      method: 'GET',
      path: '/health',
      options,
    });
  }

  /** List scoped API keys */
  async listApiKeys(options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'GET',
      path: '/v1/api-keys',
      options,
    });
  }

  /** Create scoped API key with optional line allowlist */
  async createApiKey(body: CreateApiKeyRequest, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: '/v1/api-keys',
      body,
      options,
    });
  }

  /** Revoke an API key */
  async revokeApiKey(keyId: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'DELETE',
      path: `/v1/api-keys/${encodeURIComponent(String(keyId))}`,
      options,
    });
  }

  /** Create a hosted USD checkout session for Starter, Pro, Scale, or Pay-as-you-go top-ups */
  async createBillingCheckout(body: BillingCheckoutRequest, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: '/v1/billing/checkout',
      body,
      options,
    });
  }

  /** Toggle opt-in metered overages on or off */
  async toggleBillingOverages(body: ToggleOveragesRequest, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: '/v1/billing/overages',
      body,
      options,
    });
  }

  /** Open the self-service billing portal for invoices, payment methods, and plan changes */
  async createBillingPortalSession(options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: '/v1/billing/portal',
      options,
    });
  }

  /** Inspect prepaid USD credit balance and ledger history */
  async getBillingWallet(options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'GET',
      path: '/v1/billing/wallet',
      options,
    });
  }

  /** Pre-checkout WhatsApp Business & AI/Developer compatibility checker (no card required) */
  async checkCompatibility(body: CompatibilityCheckRequest, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'POST',
      path: '/v1/compatibility/check',
      body,
      options,
    });
  }

  /** Current authenticated identity, email verification state, and workspace memberships */
  async getCurrentIdentity(options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'GET',
      path: '/v1/me',
      options,
    });
  }

  /** Incremental messaging event feed */
  async getStateEvents(query?: { sinceSeq?: number; limit?: number; lineId?: string }, options?: RequestOptions): Promise<StateEventsResponse> {
    return this.transport.request<StateEventsResponse>({
      method: 'GET',
      path: '/v1/state/events',
      query: query ? {
        "since_seq": query.sinceSeq,
        "limit": query.limit,
        "line_id": query.lineId,
      } : undefined,
      options,
    });
  }

  /** Workspace messaging summary counters */
  async getStateSummary(options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'GET',
      path: '/v1/state/summary',
      options,
    });
  }

  /** Current plan quotas, fair-metering breakdown, next-invoice estimator, USD wallet balance, and live usage */
  async getAccountUsage(options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.transport.request<Record<string, unknown>>({
      method: 'GET',
      path: '/v1/usage',
      options,
    });
  }
}

export class PahVentureMessagingClient {
  private readonly transport: HttpTransport;
  public readonly lines: LinesResource;
  public readonly messages: MessagesResource;
  public readonly conversations: ConversationsResource;
  public readonly contacts: ContactsResource;
  public readonly media: MediaResource;
  public readonly templates: TemplatesResource;
  public readonly drafts: DraftsResource;
  public readonly webhooks: WebhooksResource;
  public readonly onboarding: OnboardingResource;
  public readonly support: SupportResource;
  public readonly workspace: WorkspaceResource;

  constructor(options: ClientOptions = {}) {
    this.transport = new HttpTransport(options);
    this.lines = new LinesResource(this.transport);
    this.messages = new MessagesResource(this.transport);
    this.conversations = new ConversationsResource(this.transport);
    this.contacts = new ContactsResource(this.transport);
    this.media = new MediaResource(this.transport);
    this.templates = new TemplatesResource(this.transport);
    this.drafts = new DraftsResource(this.transport);
    this.webhooks = new WebhooksResource(this.transport);
    this.onboarding = new OnboardingResource(this.transport);
    this.support = new SupportResource(this.transport);
    this.workspace = new WorkspaceResource(this.transport);
  }
}
