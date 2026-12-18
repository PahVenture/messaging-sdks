// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

package pahventure

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"reflect"
	"strconv"
	"strings"
	"time"
)

// DefaultBaseURL is the production Pah Venture Messaging API base URL.
const DefaultBaseURL = "https://messaging.pahventure.com"

// APIError is returned whenever the API responds with a non-2xx HTTP status.
type APIError struct {
	Status    int
	Code      string
	Message   string
	RequestID string
	RawBody   string
}

func (e *APIError) Error() string {
	return fmt.Sprintf("pahventure api error (%d %s): %s", e.Status, e.Code, e.Message)
}

// ClientOption configures a Pah Venture Messaging Client.
type ClientOption func(*Client)

// WithBaseURL overrides the API base URL.
func WithBaseURL(baseURL string) ClientOption {
	return func(c *Client) { c.baseURL = strings.TrimRight(baseURL, "/") }
}

// WithHTTPClient provides a custom *http.Client.
func WithHTTPClient(hc *http.Client) ClientOption {
	return func(c *Client) {
		if hc != nil {
			c.httpClient = hc
		}
	}
}

// WithTimeout configures the default HTTP client timeout without mutating a caller-supplied *http.Client.
func WithTimeout(d time.Duration) ClientOption {
	return func(c *Client) {
		if c.httpClient == nil {
			c.httpClient = &http.Client{Timeout: d}
			return
		}
		cloned := *c.httpClient
		cloned.Timeout = d
		c.httpClient = &cloned
	}
}

// Client is the official Go client for Pah Venture Messaging.
type Client struct {
	apiKey     string
	baseURL    string
	httpClient *http.Client

	Lines *LinesService
	Messages *MessagesService
	Conversations *ConversationsService
	Contacts *ContactsService
	Media *MediaService
	Templates *TemplatesService
	Drafts *DraftsService
	Webhooks *WebhooksService
	Onboarding *OnboardingService
	Support *SupportService
	Workspace *WorkspaceService
}

// NewClient constructs a new Pah Venture Messaging API client.
func NewClient(apiKey string, opts ...ClientOption) *Client {
	c := &Client{
		apiKey:     apiKey,
		baseURL:    DefaultBaseURL,
		httpClient: &http.Client{Timeout: 30 * time.Second},
	}
	for _, opt := range opts {
		opt(c)
	}
	c.Lines = &LinesService{client: c}
	c.Messages = &MessagesService{client: c}
	c.Conversations = &ConversationsService{client: c}
	c.Contacts = &ContactsService{client: c}
	c.Media = &MediaService{client: c}
	c.Templates = &TemplatesService{client: c}
	c.Drafts = &DraftsService{client: c}
	c.Webhooks = &WebhooksService{client: c}
	c.Onboarding = &OnboardingService{client: c}
	c.Support = &SupportService{client: c}
	c.Workspace = &WorkspaceService{client: c}
	return c
}

func (c *Client) buildURL(path string, query url.Values) string {
	full := c.baseURL + path
	if len(query) > 0 {
		full += "?" + query.Encode()
	}
	return full
}

func isNilBody(body any) bool {
	if body == nil {
		return true
	}
	v := reflect.ValueOf(body)
	switch v.Kind() {
	case reflect.Ptr, reflect.Interface, reflect.Map, reflect.Slice:
		return v.IsNil()
	default:
		return false
	}
}

func (c *Client) doJSON(ctx context.Context, method, path string, query url.Values, body any, out any) error {
	var bodyReader io.Reader
	hasBody := false
	if !isNilBody(body) {
		b, err := json.Marshal(body)
		if err != nil {
			return err
		}
		bodyReader = bytes.NewReader(b)
		hasBody = true
	}
	req, err := http.NewRequestWithContext(ctx, method, c.buildURL(path, query), bodyReader)
	if err != nil {
		return err
	}
	req.Header.Set("Accept", "application/json")
	req.Header.Set("User-Agent", "pahventure-messaging-go/0.1.0")
	if c.apiKey != "" {
		req.Header.Set("Authorization", "Bearer "+c.apiKey)
	}
	if hasBody {
		req.Header.Set("Content-Type", "application/json")
	}
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	raw, err := io.ReadAll(resp.Body)
	if err != nil {
		return err
	}
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return parseAPIError(resp.StatusCode, resp.Header, raw)
	}
	if out != nil && len(raw) > 0 {
		if err := json.Unmarshal(raw, out); err != nil {
			return err
		}
	}
	return nil
}

func (c *Client) doBinary(ctx context.Context, method, path string, query url.Values) ([]byte, error) {
	req, err := http.NewRequestWithContext(ctx, method, c.buildURL(path, query), nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Accept", "*/*")
	req.Header.Set("User-Agent", "pahventure-messaging-go/0.1.0")
	if c.apiKey != "" {
		req.Header.Set("Authorization", "Bearer "+c.apiKey)
	}
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	raw, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, parseAPIError(resp.StatusCode, resp.Header, raw)
	}
	return raw, nil
}

func (c *Client) uploadRaw(ctx context.Context, targetURL, method string, data []byte, headers map[string]string) error {
	req, err := http.NewRequestWithContext(ctx, method, targetURL, bytes.NewReader(data))
	if err != nil {
		return err
	}
	for k, v := range headers {
		req.Header.Set(k, v)
	}
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	raw, _ := io.ReadAll(resp.Body)
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return &APIError{
			Status:  resp.StatusCode,
			Code:    "media_upload_failed",
			Message: fmt.Sprintf("media upload failed (HTTP %d): %s", resp.StatusCode, string(raw)),
			RawBody: string(raw),
		}
	}
	return nil
}

func parseAPIError(status int, hdrs http.Header, raw []byte) error {
	apiErr := &APIError{
		Status:    status,
		Code:      fmt.Sprintf("http_%d", status),
		Message:   string(raw),
		RequestID: hdrs.Get("X-Request-Id"),
		RawBody:   string(raw),
	}
	var parsed map[string]any
	if err := json.Unmarshal(raw, &parsed); err == nil {
		if msg, ok := parsed["message"].(string); ok && msg != "" {
			apiErr.Message = msg
		} else if e, ok := parsed["error"].(string); ok && e != "" {
			apiErr.Message = e
		}
		if code, ok := parsed["error"].(string); ok && code != "" {
			apiErr.Code = code
		}
		if reqID, ok := parsed["request_id"].(string); ok && reqID != "" {
			apiErr.RequestID = reqID
		}
	}
	return apiErr
}

type LinesService struct{ client *Client }

// List: List connected WhatsApp Business lines (unlimited lines, $0/line) including `delivery_mode`
func (s *LinesService) List(ctx context.Context) (*LineListResponse, error) {
	var out LineListResponse
	if err := s.client.doJSON(ctx, "GET", "/v1/lines", nil, nil, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// GetSyncState: Coexistence device sync progress (contacts & 6-month history)
func (s *LinesService) GetSyncState(ctx context.Context) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "GET", "/v1/lines/sync-state", nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// ConfigureAutomation: Configure conversational automation (slash commands & ice breakers)
func (s *LinesService) ConfigureAutomation(ctx context.Context, phoneNumberId string, body map[string]any) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/lines/%s/automation", url.PathEscape(phoneNumberId)), nil, body, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// SetDeliveryMode: Switch line between `full_memory` and `direct_relay`
func (s *LinesService) SetDeliveryMode(ctx context.Context, phoneNumberId string, body *DeliveryModeRequest) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/lines/%s/delivery-mode", url.PathEscape(phoneNumberId)), nil, body, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// GetDisplayNameStatus: Get WhatsApp Business Display Name verification and re-registration status
func (s *LinesService) GetDisplayNameStatus(ctx context.Context, phoneNumberId string) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "GET", fmt.Sprintf("/v1/lines/%s/display-name", url.PathEscape(phoneNumberId)), nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// UpdateDisplayName: Request a WhatsApp Business Display Name change via Meta verification
func (s *LinesService) UpdateDisplayName(ctx context.Context, phoneNumberId string, body *UpdateDisplayNameRequest) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/lines/%s/display-name", url.PathEscape(phoneNumberId)), nil, body, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// GetBusinessProfile: Get WhatsApp Business Profile (about, address, description, email, profile photo, websites, vertical)
func (s *LinesService) GetBusinessProfile(ctx context.Context, phoneNumberId string) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "GET", fmt.Sprintf("/v1/lines/%s/profile", url.PathEscape(phoneNumberId)), nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// UpdateBusinessProfile: Update WhatsApp Business Profile fields including optional `profile_picture_file_id`
func (s *LinesService) UpdateBusinessProfile(ctx context.Context, phoneNumberId string, body map[string]any) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/lines/%s/profile", url.PathEscape(phoneNumberId)), nil, body, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// ListQrCodes: List WhatsApp QR codes & short links
func (s *LinesService) ListQrCodes(ctx context.Context, phoneNumberId string) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "GET", fmt.Sprintf("/v1/lines/%s/qr-codes", url.PathEscape(phoneNumberId)), nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// CreateQrCode: Create QR code
func (s *LinesService) CreateQrCode(ctx context.Context, phoneNumberId string, body map[string]any) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/lines/%s/qr-codes", url.PathEscape(phoneNumberId)), nil, body, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// DeleteQrCode: Delete QR code
func (s *LinesService) DeleteQrCode(ctx context.Context, phoneNumberId string, code string) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "DELETE", fmt.Sprintf("/v1/lines/%s/qr-codes/%s", url.PathEscape(phoneNumberId), url.PathEscape(code)), nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// TriggerCoexistenceSync: Trigger Coexistence contacts/history sync within 24h window
func (s *LinesService) TriggerCoexistenceSync(ctx context.Context, phoneNumberId string) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/lines/%s/sync", url.PathEscape(phoneNumberId)), nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

type MessagesService struct{ client *Client }

// Send: Send a WhatsApp message (text, reply, media, sticker, location, contacts, reaction, interactive, template)
func (s *MessagesService) Send(ctx context.Context, phoneNumberId string, body *SendMessageRequest) (*SendMessageResponse, error) {
	var out SendMessageResponse
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/lines/%s/messages", url.PathEscape(phoneNumberId)), nil, body, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// SendStickerCombo: Send a 512x512 WebP sticker followed by an audio clip or voice note (two-message combo)
func (s *MessagesService) SendStickerCombo(ctx context.Context, phoneNumberId string, body *SendStickerComboRequest) (*SendStickerComboResponse, error) {
	var out SendStickerComboResponse
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/lines/%s/messages/sticker-combo", url.PathEscape(phoneNumberId)), nil, body, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// MarkRead: Mark message as read with optional typing indicator
func (s *MessagesService) MarkRead(ctx context.Context, phoneNumberId string, wamid string, body *MarkReadRequest) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/lines/%s/messages/%s/read", url.PathEscape(phoneNumberId), url.PathEscape(wamid)), nil, body, &out); err != nil {
		return nil, err
	}
	return out, nil
}
// SendText is a convenience helper to send a WhatsApp text message.
func (s *MessagesService) SendText(ctx context.Context, phoneNumberID, to, body string) (*SendMessageResponse, error) {
	return s.Send(ctx, phoneNumberID, &SendMessageRequest{
		To:   to,
		Type: "text",
		Text: &SendMessageRequestText{Body: body},
	})
}

// SendTemplate is a convenience helper to send an approved WhatsApp template message.
func (s *MessagesService) SendTemplate(ctx context.Context, phoneNumberID, to string, template map[string]any) (*SendMessageResponse, error) {
	return s.Send(ctx, phoneNumberID, &SendMessageRequest{
		To:       to,
		Type:     "template",
		Template: template,
	})
}

// SendSticker is a convenience helper to send a 512x512 WebP sticker.
func (s *MessagesService) SendSticker(ctx context.Context, phoneNumberID, to string, attachment *MediaAttachmentRef) (*SendMessageResponse, error) {
	return s.Send(ctx, phoneNumberID, &SendMessageRequest{
		To:      to,
		Type:    "sticker",
		Sticker: attachment,
	})
}

type ConversationsService struct{ client *Client }

// List: List conversations with unread counts and 24h service windows
func (s *ConversationsService) List(ctx context.Context) (*ConversationListResponse, error) {
	var out ConversationListResponse
	if err := s.client.doJSON(ctx, "GET", "/v1/conversations", nil, nil, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// ListMessages: List conversation message history including inline signed sticker and media URLs
func (s *ConversationsService) ListMessages(ctx context.Context, conversationId string) (*MessageListResponse, error) {
	var out MessageListResponse
	if err := s.client.doJSON(ctx, "GET", fmt.Sprintf("/v1/conversations/%s/messages", url.PathEscape(conversationId)), nil, nil, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

type ConversationsSearchMessagesParams struct {
	Q string
}

// SearchMessages: Full-text message search
func (s *ConversationsService) SearchMessages(ctx context.Context, params *ConversationsSearchMessagesParams) (*MessageSearchResponse, error) {
	q := url.Values{}
	if params != nil {
		if params.Q != "" { q.Set("q", params.Q) }
	}
	var out MessageSearchResponse
	if err := s.client.doJSON(ctx, "GET", "/v1/messages/search", q, nil, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

type ContactsService struct{ client *Client }

// List: List WhatsApp contacts
func (s *ContactsService) List(ctx context.Context) (*ContactListResponse, error) {
	var out ContactListResponse
	if err := s.client.doJSON(ctx, "GET", "/v1/contacts", nil, nil, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// Upsert: Create or update contact
func (s *ContactsService) Upsert(ctx context.Context, body *UpsertContactRequest) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", "/v1/contacts", nil, body, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// BlockUsers: Block WhatsApp users
func (s *ContactsService) BlockUsers(ctx context.Context, phoneNumberId string, body map[string]any) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/lines/%s/block-users", url.PathEscape(phoneNumberId)), nil, body, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// UnblockUsers: Unblock WhatsApp users
func (s *ContactsService) UnblockUsers(ctx context.Context, phoneNumberId string, body map[string]any) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "DELETE", fmt.Sprintf("/v1/lines/%s/block-users", url.PathEscape(phoneNumberId)), nil, body, &out); err != nil {
		return nil, err
	}
	return out, nil
}

type MediaService struct{ client *Client }

// List: List stored media files and 512x512 WebP stickers (includes ready-to-render preview_url)
func (s *MediaService) List(ctx context.Context) (*MediaListResponse, error) {
	var out MediaListResponse
	if err := s.client.doJSON(ctx, "GET", "/v1/media", nil, nil, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// UploadFromUrl: Import a media file (up to 25 MB) directly from a public or presigned HTTPS URL server-side with SSRF, WhatsApp, and quota validation
func (s *MediaService) UploadFromUrl(ctx context.Context, body *UploadMediaFromUrlRequest) (*FinalizedMediaResponse, error) {
	var out FinalizedMediaResponse
	if err := s.client.doJSON(ctx, "POST", "/v1/media/from-url", nil, body, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// PrepareUpload: Step 1: Prepare a signed large-media upload session (up to 16 MB video/audio, 5 MB image, 100 MB document)
func (s *MediaService) PrepareUpload(ctx context.Context, body *PrepareMediaUploadRequest) (*PrepareMediaUploadResponse, error) {
	var out PrepareMediaUploadResponse
	if err := s.client.doJSON(ctx, "POST", "/v1/media/uploads/prepare", nil, body, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// FinalizeUpload: Step 3: Verify SHA-256 & WhatsApp constraints, register reusable file_id, and return signed download URL
func (s *MediaService) FinalizeUpload(ctx context.Context, uploadId string) (*FinalizedMediaResponse, error) {
	var out FinalizedMediaResponse
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/media/uploads/%s/finalize", url.PathEscape(uploadId)), nil, nil, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// Download: Stream download of stored media or sticker
func (s *MediaService) Download(ctx context.Context, fileId string) ([]byte, error) {
	return s.client.doBinary(ctx, "GET", fmt.Sprintf("/v1/media/%s", url.PathEscape(fileId)), nil)
}

type MediaGetSignedUrlParams struct {
	TtlSecs int64
}

// GetSignedUrl: Generate a short-lived streaming signed download URL
func (s *MediaService) GetSignedUrl(ctx context.Context, fileId string, params *MediaGetSignedUrlParams) (*SignedMediaUrlResponse, error) {
	q := url.Values{}
	if params != nil {
		if params.TtlSecs != 0 { q.Set("ttl_secs", strconv.FormatInt(params.TtlSecs, 10)) }
	}
	var out SignedMediaUrlResponse
	if err := s.client.doJSON(ctx, "GET", fmt.Sprintf("/v1/media/%s/signed-url", url.PathEscape(fileId)), q, nil, &out); err != nil {
		return nil, err
	}
	return &out, nil
}
// UploadFileInput configures the 3-step media upload helper.
type UploadFileInput struct {
	FileName      string
	MimeType      string
	Kind          string // "image", "video", "audio", "document", or "sticker"
	PhoneNumberID string
	UploadTarget  string // "auto" (default), "storage", or "direct"
}

// UploadFile performs the full 3-step upload (prepare -> PUT bytes -> finalize) with SHA-256 verification.
func (s *MediaService) UploadFile(ctx context.Context, data []byte, input UploadFileInput) (*FinalizedMediaResponse, error) {
	sum := sha256.Sum256(data)
	target := input.UploadTarget
	if target == "" {
		target = "auto"
	}
	prepared, err := s.PrepareUpload(ctx, &PrepareMediaUploadRequest{
		FileName:      input.FileName,
		MimeType:      input.MimeType,
		Size:          int64(len(data)),
		Kind:          input.Kind,
		PhoneNumberId: input.PhoneNumberID,
		Sha256:        hex.EncodeToString(sum[:]),
		UploadTarget:  target,
	})
	if err != nil {
		return nil, err
	}
	if prepared.UploadUrl == "" || prepared.UploadId == "" {
		return nil, &APIError{Status: 500, Code: "invalid_upload_session", Message: "missing upload_url or upload_id"}
	}
	method := prepared.Method
	if method == "" {
		method = http.MethodPut
	}
	hdrs := map[string]string{}
	hasCT := false
	for k, v := range prepared.Headers {
		hdrs[k] = v
		if strings.EqualFold(k, "content-type") {
			hasCT = true
		}
	}
	if !hasCT {
		hdrs["Content-Type"] = input.MimeType
	}
	if err := s.client.uploadRaw(ctx, prepared.UploadUrl, method, data, hdrs); err != nil {
		return nil, err
	}
	return s.FinalizeUpload(ctx, prepared.UploadId)
}

type TemplatesService struct{ client *Client }

// CreateMediaHeaderHandle: Prepare a media file as a WhatsApp template header
func (s *TemplatesService) CreateMediaHeaderHandle(ctx context.Context, phoneNumberId string, fileId string) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/lines/%s/media/%s/header-handle", url.PathEscape(phoneNumberId), url.PathEscape(fileId)), nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// Create: Create a WhatsApp message template
func (s *TemplatesService) Create(ctx context.Context, phoneNumberId string, body *CreateTemplateRequest) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/lines/%s/templates", url.PathEscape(phoneNumberId)), nil, body, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// Sync: Sync WhatsApp message templates
func (s *TemplatesService) Sync(ctx context.Context, phoneNumberId string) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/lines/%s/templates/sync", url.PathEscape(phoneNumberId)), nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// Delete: Delete a WhatsApp message template
func (s *TemplatesService) Delete(ctx context.Context, phoneNumberId string, name string) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "DELETE", fmt.Sprintf("/v1/lines/%s/templates/%s", url.PathEscape(phoneNumberId), url.PathEscape(name)), nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// List: List synchronized message templates
func (s *TemplatesService) List(ctx context.Context) (*TemplateListResponse, error) {
	var out TemplateListResponse
	if err := s.client.doJSON(ctx, "GET", "/v1/templates", nil, nil, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

type DraftsService struct{ client *Client }

type DraftsListParams struct {
	Status string
}

// List: List Human-Approval AI Reply Drafts
func (s *DraftsService) List(ctx context.Context, params *DraftsListParams) (*DraftListResponse, error) {
	q := url.Values{}
	if params != nil {
		if params.Status != "" { q.Set("status", params.Status) }
	}
	var out DraftListResponse
	if err := s.client.doJSON(ctx, "GET", "/v1/drafts", q, nil, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// Create: Stage an AI reply draft for human approval before sending on WhatsApp
func (s *DraftsService) Create(ctx context.Context, body *CreateReplyDraftRequest) (*ReplyDraft, error) {
	var out ReplyDraft
	if err := s.client.doJSON(ctx, "POST", "/v1/drafts", nil, body, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// Approve: Approve and immediately send a pending AI reply draft on WhatsApp
func (s *DraftsService) Approve(ctx context.Context, draftId string) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/drafts/%s/approve", url.PathEscape(draftId)), nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// Reject: Reject a pending AI reply draft without sending
func (s *DraftsService) Reject(ctx context.Context, draftId string) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/drafts/%s/reject", url.PathEscape(draftId)), nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

type WebhooksService struct{ client *Client }

// List: List outbound webhook endpoints (including subscribed events, line_ids, signature_format, and enabled state)
func (s *WebhooksService) List(ctx context.Context) (*WebhookListResponse, error) {
	var out WebhookListResponse
	if err := s.client.doJSON(ctx, "GET", "/v1/webhooks", nil, nil, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// Create: Create signed outbound webhook endpoint with event and line filtering
func (s *WebhooksService) Create(ctx context.Context, body *CreateWebhookRequest) (*CreatedWebhookResponse, error) {
	var out CreatedWebhookResponse
	if err := s.client.doJSON(ctx, "POST", "/v1/webhooks", nil, body, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

type WebhooksListDeliveriesParams struct {
	EndpointId string
	Limit int64
}

// ListDeliveries: Inspect deduplicated outbound webhook delivery history
func (s *WebhooksService) ListDeliveries(ctx context.Context, params *WebhooksListDeliveriesParams) (map[string]any, error) {
	q := url.Values{}
	if params != nil {
		if params.EndpointId != "" { q.Set("endpoint_id", params.EndpointId) }
		if params.Limit != 0 { q.Set("limit", strconv.FormatInt(params.Limit, 10)) }
	}
	var out map[string]any
	if err := s.client.doJSON(ctx, "GET", "/v1/webhooks/deliveries", q, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// ListEvents: List all valid outbound webhook event types, category wildcards, and curated presets
func (s *WebhooksService) ListEvents(ctx context.Context) (*WebhookEventsCatalog, error) {
	var out WebhookEventsCatalog
	if err := s.client.doJSON(ctx, "GET", "/v1/webhooks/events", nil, nil, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// Update: Update outbound webhook endpoint (events, line_ids, signature_format, URL, secret, or enabled state)
func (s *WebhooksService) Update(ctx context.Context, endpointId string, body *UpdateWebhookRequest) (*WebhookEndpoint, error) {
	var out WebhookEndpoint
	if err := s.client.doJSON(ctx, "PATCH", fmt.Sprintf("/v1/webhooks/%s", url.PathEscape(endpointId)), nil, body, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// Delete: Delete outbound webhook endpoint
func (s *WebhooksService) Delete(ctx context.Context, endpointId string) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "DELETE", fmt.Sprintf("/v1/webhooks/%s", url.PathEscape(endpointId)), nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// RotateSecret: Rotate webhook signing_secret
func (s *WebhooksService) RotateSecret(ctx context.Context, endpointId string) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/webhooks/%s/rotate-secret", url.PathEscape(endpointId)), nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// Test: Send a signed test webhook event
func (s *WebhooksService) Test(ctx context.Context, endpointId string) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/webhooks/%s/test", url.PathEscape(endpointId)), nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}
// VerifySignature verifies an incoming webhook request signature in constant time.
func (s *WebhooksService) VerifySignature(opts WebhookVerifyOptions) bool {
	return VerifyWebhookSignature(opts)
}

type OnboardingService struct{ client *Client }

// ListConnectSessions: List Third-Party SaaS end-customer connect sessions (`external_ref`)
func (s *OnboardingService) ListConnectSessions(ctx context.Context) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "GET", "/v1/onboarding/connect-sessions", nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// CreateConnectSession: Create a temporary Third-Party SaaS connect session URL bound to your `external_ref`
func (s *OnboardingService) CreateConnectSession(ctx context.Context, body *CreateSaasConnectSessionRequest) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", "/v1/onboarding/connect-sessions", nil, body, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// RevokeConnectSession: Revoke an isolated Third-Party SaaS connect session
func (s *OnboardingService) RevokeConnectSession(ctx context.Context, sessionId string) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "DELETE", fmt.Sprintf("/v1/onboarding/connect-sessions/%s", url.PathEscape(sessionId)), nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// CreateLink: Issue a short-lived single-use onboarding handoff URL to link a WhatsApp Business line
func (s *OnboardingService) CreateLink(ctx context.Context, body *OnboardingLinkRequest) (*OnboardingLinkResponse, error) {
	var out OnboardingLinkResponse
	if err := s.client.doJSON(ctx, "POST", "/v1/onboarding/link", nil, body, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

type SupportService struct{ client *Client }

type SupportListTicketsParams struct {
	Status string
	Limit int64
}

// ListTickets: List support / PQR tickets isolated to the current workspace
func (s *SupportService) ListTickets(ctx context.Context, params *SupportListTicketsParams) (*SupportTicketListResponse, error) {
	q := url.Values{}
	if params != nil {
		if params.Status != "" { q.Set("status", params.Status) }
		if params.Limit != 0 { q.Set("limit", strconv.FormatInt(params.Limit, 10)) }
	}
	var out SupportTicketListResponse
	if err := s.client.doJSON(ctx, "GET", "/v1/support/tickets", q, nil, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// CreateTicket: Create a support / PQR ticket with idempotency_key, structured metadata, and optional file attachments
func (s *SupportService) CreateTicket(ctx context.Context, body *CreateSupportTicketRequest) (*SupportTicket, error) {
	var out SupportTicket
	if err := s.client.doJSON(ctx, "POST", "/v1/support/tickets", nil, body, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// GetTicket: Inspect a workspace support / PQR ticket with live status and public support comments
func (s *SupportService) GetTicket(ctx context.Context, ticketId string) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "GET", fmt.Sprintf("/v1/support/tickets/%s", url.PathEscape(ticketId)), nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// CloseTicket: Close an open, in_progress, or reopened support / PQR ticket
func (s *SupportService) CloseTicket(ctx context.Context, ticketId string, body *CloseSupportTicketRequest) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/support/tickets/%s/close", url.PathEscape(ticketId)), nil, body, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// AddComment: Add a customer comment and optional media library attachments to an existing support ticket
func (s *SupportService) AddComment(ctx context.Context, ticketId string, body *AddSupportCommentRequest) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/support/tickets/%s/comments", url.PathEscape(ticketId)), nil, body, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// ReopenTicket: Reopen a previously resolved or closed support / PQR ticket
func (s *SupportService) ReopenTicket(ctx context.Context, ticketId string) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", fmt.Sprintf("/v1/support/tickets/%s/reopen", url.PathEscape(ticketId)), nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

type WorkspaceService struct{ client *Client }

// GetHealth: Public service availability check
func (s *WorkspaceService) GetHealth(ctx context.Context) (*HealthResponse, error) {
	var out HealthResponse
	if err := s.client.doJSON(ctx, "GET", "/health", nil, nil, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// ListApiKeys: List scoped API keys
func (s *WorkspaceService) ListApiKeys(ctx context.Context) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "GET", "/v1/api-keys", nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// CreateApiKey: Create scoped API key with optional line allowlist
func (s *WorkspaceService) CreateApiKey(ctx context.Context, body *CreateApiKeyRequest) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", "/v1/api-keys", nil, body, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// RevokeApiKey: Revoke an API key
func (s *WorkspaceService) RevokeApiKey(ctx context.Context, keyId string) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "DELETE", fmt.Sprintf("/v1/api-keys/%s", url.PathEscape(keyId)), nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// CreateBillingCheckout: Create a hosted USD checkout session for Starter, Pro, Scale, or Pay-as-you-go top-ups
func (s *WorkspaceService) CreateBillingCheckout(ctx context.Context, body *BillingCheckoutRequest) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", "/v1/billing/checkout", nil, body, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// ToggleBillingOverages: Toggle opt-in metered overages on or off
func (s *WorkspaceService) ToggleBillingOverages(ctx context.Context, body *ToggleOveragesRequest) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", "/v1/billing/overages", nil, body, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// CreateBillingPortalSession: Open the self-service billing portal for invoices, payment methods, and plan changes
func (s *WorkspaceService) CreateBillingPortalSession(ctx context.Context) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", "/v1/billing/portal", nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// GetBillingWallet: Inspect prepaid USD credit balance and ledger history
func (s *WorkspaceService) GetBillingWallet(ctx context.Context) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "GET", "/v1/billing/wallet", nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// CheckCompatibility: Pre-checkout WhatsApp Business & AI/Developer compatibility checker (no card required)
func (s *WorkspaceService) CheckCompatibility(ctx context.Context, body *CompatibilityCheckRequest) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "POST", "/v1/compatibility/check", nil, body, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// GetCurrentIdentity: Current authenticated identity, email verification state, and workspace memberships
func (s *WorkspaceService) GetCurrentIdentity(ctx context.Context) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "GET", "/v1/me", nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

type WorkspaceGetStateEventsParams struct {
	SinceSeq int64
	Limit int64
	LineId string
}

// GetStateEvents: Incremental messaging event feed
func (s *WorkspaceService) GetStateEvents(ctx context.Context, params *WorkspaceGetStateEventsParams) (*StateEventsResponse, error) {
	q := url.Values{}
	if params != nil {
		if params.SinceSeq != 0 { q.Set("since_seq", strconv.FormatInt(params.SinceSeq, 10)) }
		if params.Limit != 0 { q.Set("limit", strconv.FormatInt(params.Limit, 10)) }
		if params.LineId != "" { q.Set("line_id", params.LineId) }
	}
	var out StateEventsResponse
	if err := s.client.doJSON(ctx, "GET", "/v1/state/events", q, nil, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// GetStateSummary: Workspace messaging summary counters
func (s *WorkspaceService) GetStateSummary(ctx context.Context) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "GET", "/v1/state/summary", nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}

// GetAccountUsage: Current plan quotas, fair-metering breakdown, next-invoice estimator, USD wallet balance, and live usage
func (s *WorkspaceService) GetAccountUsage(ctx context.Context) (map[string]any, error) {
	var out map[string]any
	if err := s.client.doJSON(ctx, "GET", "/v1/usage", nil, nil, &out); err != nil {
		return nil, err
	}
	return out, nil
}
