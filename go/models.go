// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

package pahventure

// Bool returns a pointer to the given bool value for optional boolean JSON fields.
func Bool(v bool) *bool { return &v }

type AddSupportCommentRequest struct {
	Body string `json:"body"`
	FileIds []string `json:"file_ids,omitempty"`
}

type BillingCheckoutRequest struct {
	ApplyLaunchPromo *bool `json:"apply_launch_promo,omitempty"`
	Cycle string `json:"cycle,omitempty"`
	Kind string `json:"kind,omitempty"`
	PlanId string `json:"plan_id,omitempty"`
	TopupUsd int64 `json:"topup_usd,omitempty"`
}

type CloseSupportTicketRequest struct {
	Note string `json:"note,omitempty"`
	Resolution string `json:"resolution,omitempty"`
}

type CompatibilityCheckRequest struct {
	AiClient string `json:"ai_client,omitempty"`
	CountryCode string `json:"country_code,omitempty"`
	MonthlyMessagesEst int64 `json:"monthly_messages_est,omitempty"`
	NeedsGroups *bool `json:"needs_groups,omitempty"`
	UseCase string `json:"use_case,omitempty"`
	WhatsappAppType string `json:"whatsapp_app_type,omitempty"`
	WhatsappVersionOk *bool `json:"whatsapp_version_ok,omitempty"`
}

type Contact struct {
	Blocked *bool `json:"blocked,omitempty"`
	Bsuid string `json:"bsuid,omitempty"`
	ContactId string `json:"contact_id,omitempty"`
	PhoneNumberId string `json:"phone_number_id,omitempty"`
	ProfileName string `json:"profile_name,omitempty"`
	UpdatedAt int64 `json:"updated_at,omitempty"`
	Username string `json:"username,omitempty"`
	WaId string `json:"wa_id,omitempty"`
}

type ContactListResponse struct {
	Contacts []Contact `json:"contacts,omitempty"`
}

type Conversation struct {
	ContactId string `json:"contact_id,omitempty"`
	ConversationId string `json:"conversation_id,omitempty"`
	LastActor string `json:"last_actor,omitempty"`
	LastMessageAt int64 `json:"last_message_at,omitempty"`
	PhoneNumberId string `json:"phone_number_id,omitempty"`
	ServiceWindowExpiresAt int64 `json:"service_window_expires_at,omitempty"`
	UnreadCount int64 `json:"unread_count,omitempty"`
}

type ConversationListResponse struct {
	Conversations []Conversation `json:"conversations,omitempty"`
}

type CreateApiKeyRequest struct {
	AllowedLineIds []string `json:"allowed_line_ids,omitempty"`
	Name string `json:"name"`
	Scopes []string `json:"scopes,omitempty"`
}

type CreatedWebhookResponse struct {
	CreatedAt int64 `json:"created_at,omitempty"`
	EffectiveSignatureHeader string `json:"effective_signature_header,omitempty"`
	Enabled *bool `json:"enabled,omitempty"`
	EndpointId string `json:"endpoint_id,omitempty"`
	Events []string `json:"events,omitempty"`
	LineIds []string `json:"line_ids,omitempty"`
	Name string `json:"name,omitempty"`
	SignatureFormat string `json:"signature_format,omitempty"`
	SignatureHeader string `json:"signature_header,omitempty"`
	SigningSecret string `json:"signing_secret,omitempty"`
	TargetUrl string `json:"target_url,omitempty"`
}

type CreateReplyDraftRequest struct {
	Body string `json:"body"`
	ConversationId string `json:"conversation_id,omitempty"`
	PhoneNumberId string `json:"phone_number_id"`
	Recipient string `json:"recipient,omitempty"`
	ReplyToWamid string `json:"reply_to_wamid,omitempty"`
	To string `json:"to,omitempty"`
}

type CreateSaasConnectSessionRequest struct {
	CustomerName string `json:"customer_name,omitempty"`
	ExpiresInHours int64 `json:"expires_in_hours,omitempty"`
	ExternalRef string `json:"external_ref"`
	Mode string `json:"mode,omitempty"`
	RedirectUrl string `json:"redirect_url,omitempty"`
	WebhookUrl string `json:"webhook_url,omitempty"`
}

type CreateSupportTicketRequest struct {
	ClientName string `json:"client_name,omitempty"`
	ConversationId string `json:"conversation_id,omitempty"`
	CursorSeq int64 `json:"cursor_seq,omitempty"`
	Description string `json:"description"`
	FileId string `json:"file_id,omitempty"`
	FileIds []string `json:"file_ids,omitempty"`
	IdempotencyKey string `json:"idempotency_key,omitempty"`
	Impact string `json:"impact,omitempty"`
	IncidentTimestamp string `json:"incident_timestamp,omitempty"`
	McpTool string `json:"mcp_tool,omitempty"`
	MessageId string `json:"message_id,omitempty"`
	MetaErrorCode int64 `json:"meta_error_code,omitempty"`
	MetaErrorMessage string `json:"meta_error_message,omitempty"`
	PhoneNumberId string `json:"phone_number_id,omitempty"`
	PqrType string `json:"pqr_type,omitempty"`
	Priority string `json:"priority,omitempty"`
	Severity string `json:"severity,omitempty"`
	TemplateName string `json:"template_name,omitempty"`
	Title string `json:"title"`
	Wamid string `json:"wamid,omitempty"`
}

type CreateTemplateRequest struct {
	Category string `json:"category"`
	Components []map[string]any `json:"components"`
	HeaderFileId string `json:"header_file_id,omitempty"`
	Language string `json:"language"`
	Name string `json:"name"`
}

// CreateWebhookRequest: Register a signed HTTPS outbound webhook endpoint. Supported signature_format modes: `pvm` (default), `stripe`, `standard_webhooks`, `github`, and `bearer`.
type CreateWebhookRequest struct {
	Enabled *bool `json:"enabled,omitempty"`
	Events []string `json:"events,omitempty"`
	LineIds []string `json:"line_ids,omitempty"`
	Name string `json:"name"`
	SignatureFormat string `json:"signature_format,omitempty"`
	SignatureHeader string `json:"signature_header,omitempty"`
	SigningSecret string `json:"signing_secret,omitempty"`
	TargetUrl string `json:"target_url"`
}

type DeliveryModeRequest struct {
	DeliveryMode string `json:"delivery_mode"`
}

type DraftListResponse struct {
	Drafts []ReplyDraft `json:"drafts,omitempty"`
}

type ErrorResponse struct {
	Error string `json:"error,omitempty"`
	Message string `json:"message,omitempty"`
	RequestId string `json:"request_id,omitempty"`
}

type FinalizedMediaResponse struct {
	ByteLen int64 `json:"byte_len,omitempty"`
	DirectSignedDownloadUrl string `json:"direct_signed_download_url,omitempty"`
	DownloadUrlExpiresAt int64 `json:"download_url_expires_at,omitempty"`
	FileId string `json:"file_id,omitempty"`
	FileName string `json:"file_name,omitempty"`
	Kind string `json:"kind,omitempty"`
	MimeType string `json:"mime_type,omitempty"`
	Ok *bool `json:"ok,omitempty"`
	Sha256 string `json:"sha256,omitempty"`
	SignedDownloadUrl string `json:"signed_download_url,omitempty"`
	UploadId string `json:"upload_id,omitempty"`
}

type HealthResponse struct {
	Ok *bool `json:"ok,omitempty"`
	Service string `json:"service,omitempty"`
	Status string `json:"status,omitempty"`
}

type Line struct {
	DeliveryMode string `json:"delivery_mode,omitempty"`
	DisplayPhoneNumber string `json:"display_phone_number,omitempty"`
	MessagingAccountId string `json:"messaging_account_id,omitempty"`
	MetaStatus string `json:"meta_status,omitempty"`
	MpsLimit int64 `json:"mps_limit,omitempty"`
	OnboardingMode string `json:"onboarding_mode,omitempty"`
	PhoneNumberId string `json:"phone_number_id,omitempty"`
	QualityRating string `json:"quality_rating,omitempty"`
	RegistrationState string `json:"registration_state,omitempty"`
	VerifiedName string `json:"verified_name,omitempty"`
}

type LineListResponse struct {
	Lines []Line `json:"lines,omitempty"`
}

type MarkReadRequest struct {
	TypingIndicator *bool `json:"typing_indicator,omitempty"`
}

type MediaAttachmentRef struct {
	Caption string `json:"caption,omitempty"`
	FileId string `json:"file_id,omitempty"`
	Filename string `json:"filename,omitempty"`
	Id string `json:"id,omitempty"`
	Link string `json:"link,omitempty"`
	UploadId string `json:"upload_id,omitempty"`
	Voice *bool `json:"voice,omitempty"`
}

type MediaFile struct {
	Animated *bool `json:"animated,omitempty"`
	ByteLen int64 `json:"byte_len,omitempty"`
	CreatedAt int64 `json:"created_at,omitempty"`
	DurationMs int64 `json:"duration_ms,omitempty"`
	FileId string `json:"file_id,omitempty"`
	FileName string `json:"file_name,omitempty"`
	FrameCount int64 `json:"frame_count,omitempty"`
	Height int64 `json:"height,omitempty"`
	Kind string `json:"kind,omitempty"`
	MimeType string `json:"mime_type,omitempty"`
	PhoneNumberId string `json:"phone_number_id,omitempty"`
	PreviewUrl string `json:"preview_url,omitempty"`
	Sha256 string `json:"sha256,omitempty"`
	Status string `json:"status,omitempty"`
	Width int64 `json:"width,omitempty"`
}

type MediaListResponse struct {
	Media []MediaFile `json:"media,omitempty"`
}

type Message struct {
	BodyText string `json:"body_text,omitempty"`
	Caption string `json:"caption,omitempty"`
	ConversationId string `json:"conversation_id,omitempty"`
	Direction string `json:"direction,omitempty"`
	IsFailed *bool `json:"is_failed,omitempty"`
	MediaFileId string `json:"media_file_id,omitempty"`
	MediaFileName string `json:"media_file_name,omitempty"`
	MediaMimeType string `json:"media_mime_type,omitempty"`
	MediaUrl string `json:"media_url,omitempty"`
	MessageId string `json:"message_id,omitempty"`
	MetaErrorCode int64 `json:"meta_error_code,omitempty"`
	MsgType string `json:"msg_type,omitempty"`
	Origin string `json:"origin,omitempty"`
	PhoneNumberId string `json:"phone_number_id,omitempty"`
	SentAt int64 `json:"sent_at,omitempty"`
	Status string `json:"status,omitempty"`
	Wamid string `json:"wamid,omitempty"`
}

type MessageListResponse struct {
	Messages []Message `json:"messages,omitempty"`
}

type MessageSearchResponse struct {
	Query string `json:"query,omitempty"`
	Results []Message `json:"results,omitempty"`
}

type OnboardingLinkRequest struct {
	Mode string `json:"mode,omitempty"`
	TtlSecs int64 `json:"ttl_secs,omitempty"`
}

type OnboardingLinkResponse struct {
	ExpiresAt int64 `json:"expires_at,omitempty"`
	LinesConnected int64 `json:"lines_connected,omitempty"`
	OnboardingUrl string `json:"onboarding_url,omitempty"`
	PlanActive *bool `json:"plan_active,omitempty"`
}

type PrepareMediaUploadRequest struct {
	FileName string `json:"file_name"`
	Kind string `json:"kind"`
	MimeType string `json:"mime_type"`
	PhoneNumberId string `json:"phone_number_id,omitempty"`
	Sha256 string `json:"sha256,omitempty"`
	Size int64 `json:"size"`
	UploadTarget string `json:"upload_target,omitempty"`
}

type PrepareMediaUploadResponse struct {
	DirectHeaders map[string]string `json:"direct_headers,omitempty"`
	DirectUploadUrl string `json:"direct_upload_url,omitempty"`
	ExpiresAt int64 `json:"expires_at,omitempty"`
	ExpiresInSecs int64 `json:"expires_in_secs,omitempty"`
	Headers map[string]string `json:"headers,omitempty"`
	Method string `json:"method,omitempty"`
	UploadId string `json:"upload_id,omitempty"`
	UploadTarget string `json:"upload_target,omitempty"`
	UploadUrl string `json:"upload_url,omitempty"`
}

type ReplyDraft struct {
	BodyText string `json:"body_text,omitempty"`
	ConversationId string `json:"conversation_id,omitempty"`
	CreatedAt int64 `json:"created_at,omitempty"`
	DraftId string `json:"draft_id,omitempty"`
	PhoneNumberId string `json:"phone_number_id,omitempty"`
	Source string `json:"source,omitempty"`
	Status string `json:"status,omitempty"`
	To string `json:"to,omitempty"`
}

type SendMessageRequest struct {
	Audio *MediaAttachmentRef `json:"audio,omitempty"`
	Contacts []map[string]any `json:"contacts,omitempty"`
	Document *MediaAttachmentRef `json:"document,omitempty"`
	Image *MediaAttachmentRef `json:"image,omitempty"`
	Interactive map[string]any `json:"interactive,omitempty"`
	Location *SendMessageRequestLocation `json:"location,omitempty"`
	Reaction *SendMessageRequestReaction `json:"reaction,omitempty"`
	Recipient string `json:"recipient,omitempty"`
	ReplyToWamid string `json:"reply_to_wamid,omitempty"`
	Sticker *MediaAttachmentRef `json:"sticker,omitempty"`
	Template map[string]any `json:"template,omitempty"`
	Text *SendMessageRequestText `json:"text,omitempty"`
	To string `json:"to,omitempty"`
	Type string `json:"type"`
	Video *MediaAttachmentRef `json:"video,omitempty"`
}

type SendMessageRequestLocation struct {
	Address string `json:"address,omitempty"`
	Latitude float64 `json:"latitude,omitempty"`
	Longitude float64 `json:"longitude,omitempty"`
	Name string `json:"name,omitempty"`
}

type SendMessageRequestReaction struct {
	Emoji string `json:"emoji,omitempty"`
	MessageId string `json:"message_id,omitempty"`
}

type SendMessageRequestText struct {
	Body string `json:"body,omitempty"`
	PreviewUrl *bool `json:"preview_url,omitempty"`
}

type SendMessageResponse struct {
	ConversationId string `json:"conversation_id,omitempty"`
	CursorSeq int64 `json:"cursor_seq,omitempty"`
	MessageId string `json:"message_id,omitempty"`
	Wamid string `json:"wamid,omitempty"`
}

// SendStickerComboRequest: Send a 512x512 WebP sticker followed immediately by an audio clip or voice note as two consecutive WhatsApp messages.
type SendStickerComboRequest struct {
	AudioFileId string `json:"audio_file_id"`
	Recipient string `json:"recipient,omitempty"`
	ReplyToWamid string `json:"reply_to_wamid,omitempty"`
	StickerFileId string `json:"sticker_file_id"`
	To string `json:"to,omitempty"`
	Voice *bool `json:"voice,omitempty"`
}

type SendStickerComboResponse struct {
	Audio *SendMessageResponse `json:"audio,omitempty"`
	AudioError string `json:"audio_error,omitempty"`
	Mode string `json:"mode"`
	Partial *bool `json:"partial"`
	Sticker *SendMessageResponse `json:"sticker,omitempty"`
}

type SignedMediaUrlResponse struct {
	DirectSignedUrl string `json:"direct_signed_url,omitempty"`
	ExpiresAt int64 `json:"expires_at,omitempty"`
	FileId string `json:"file_id,omitempty"`
	SignedUrl string `json:"signed_url,omitempty"`
}

type StateEvent struct {
	CreatedAt int64 `json:"created_at,omitempty"`
	EntityId string `json:"entity_id,omitempty"`
	EventType string `json:"event_type,omitempty"`
	LineId string `json:"line_id,omitempty"`
	Payload map[string]any `json:"payload,omitempty"`
	Seq int64 `json:"seq,omitempty"`
}

type StateEventsResponse struct {
	CursorSeq int64 `json:"cursor_seq,omitempty"`
	Events []StateEvent `json:"events,omitempty"`
	SinceSeq int64 `json:"since_seq,omitempty"`
}

type SupportTicket struct {
	CreatedAt int64 `json:"created_at,omitempty"`
	PhoneNumberId string `json:"phone_number_id,omitempty"`
	PqrType string `json:"pqr_type,omitempty"`
	Priority string `json:"priority,omitempty"`
	Status string `json:"status,omitempty"`
	SupportTicketId string `json:"support_ticket_id,omitempty"`
	Title string `json:"title,omitempty"`
	UpdatedAt int64 `json:"updated_at,omitempty"`
}

type SupportTicketListResponse struct {
	Tickets []SupportTicket `json:"tickets,omitempty"`
}

type Template struct {
	Category string `json:"category,omitempty"`
	ComponentsJson string `json:"components_json,omitempty"`
	Language string `json:"language,omitempty"`
	MessagingAccountId string `json:"messaging_account_id,omitempty"`
	Name string `json:"name,omitempty"`
	Status string `json:"status,omitempty"`
	TemplateId string `json:"template_id,omitempty"`
}

type TemplateListResponse struct {
	Templates []Template `json:"templates,omitempty"`
}

type ToggleOveragesRequest struct {
	Enabled *bool `json:"enabled"`
}

type UpdateDisplayNameRequest struct {
	NewDisplayName string `json:"new_display_name"`
}

// UpdateWebhookRequest: Update webhook destination, events, line_ids, signature format, custom secret, or pause/resume delivery via `enabled`.
type UpdateWebhookRequest struct {
	Enabled *bool `json:"enabled,omitempty"`
	Events []string `json:"events,omitempty"`
	LineIds []string `json:"line_ids,omitempty"`
	Name string `json:"name,omitempty"`
	SignatureFormat string `json:"signature_format,omitempty"`
	SignatureHeader string `json:"signature_header,omitempty"`
	SigningSecret string `json:"signing_secret,omitempty"`
	TargetUrl string `json:"target_url,omitempty"`
}

type UploadMediaFromUrlRequest struct {
	FileName string `json:"file_name,omitempty"`
	Kind string `json:"kind"`
	MimeType string `json:"mime_type,omitempty"`
	PhoneNumberId string `json:"phone_number_id,omitempty"`
	Sha256 string `json:"sha256,omitempty"`
	Url string `json:"url"`
}

type UpsertContactRequest struct {
	Bsuid string `json:"bsuid,omitempty"`
	PhoneNumberId string `json:"phone_number_id"`
	ProfileName string `json:"profile_name,omitempty"`
	WaId string `json:"wa_id,omitempty"`
}

type WebhookEndpoint struct {
	CreatedAt int64 `json:"created_at,omitempty"`
	Enabled *bool `json:"enabled,omitempty"`
	EndpointId string `json:"endpoint_id,omitempty"`
	Events []string `json:"events,omitempty"`
	LineIds []string `json:"line_ids,omitempty"`
	Name string `json:"name,omitempty"`
	SignatureFormat string `json:"signature_format,omitempty"`
	SignatureHeader string `json:"signature_header,omitempty"`
	TargetUrl string `json:"target_url,omitempty"`
}

type WebhookEventsCatalog struct {
	Events []WebhookEventsCatalogEvent `json:"events,omitempty"`
	Presets []WebhookEventsCatalogPreset `json:"presets,omitempty"`
	Wildcards []WebhookEventsCatalogWildcard `json:"wildcards,omitempty"`
}

type WebhookEventsCatalogEvent struct {
	Category string `json:"category,omitempty"`
	Description string `json:"description,omitempty"`
	EventType string `json:"event_type,omitempty"`
}

type WebhookEventsCatalogPreset struct {
	Events []string `json:"events,omitempty"`
	Id string `json:"id,omitempty"`
	Label string `json:"label,omitempty"`
}

type WebhookEventsCatalogWildcard struct {
	Category string `json:"category,omitempty"`
	Description string `json:"description,omitempty"`
	Pattern string `json:"pattern,omitempty"`
}

type WebhookListResponse struct {
	Webhooks []WebhookEndpoint `json:"webhooks,omitempty"`
}
