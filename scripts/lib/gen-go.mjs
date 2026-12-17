import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';

function writeText(root, relPath, content) {
  const full = join(root, relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content, 'utf8');
}

function goType(t, isField = false) {
  if (!t) return 'any';
  switch (t.kind) {
    case 'string':
      return 'string';
    case 'integer':
      return 'int64';
    case 'number':
      return 'float64';
    case 'boolean':
      return isField ? '*bool' : 'bool';
    case 'ref':
      return isField ? `*${t.name}` : t.name;
    case 'array':
      return `[]${goType(t.itemType, false)}`;
    case 'map':
      return `map[string]${goType(t.valueType, false)}`;
    case 'binary':
      return '[]byte';
    default:
      return 'any';
  }
}

function goParamName(camel) {
  const reserved = new Set(['type', 'map', 'func', 'range', 'select', 'default', 'chan', 'interface', 'package', 'var', 'go', 'error']);
  return reserved.has(camel) ? `${camel}Val` : camel;
}

function renderGoMod() {
  return `module github.com/PahVenture/messaging-sdks/go

go 1.21
`;
}

function renderModels(ir) {
  const lines = [
    '// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.',
    '',
    'package pahventure',
    '',
    '// Bool returns a pointer to the given bool value for optional boolean JSON fields.',
    'func Bool(v bool) *bool { return &v }',
    '',
  ];

  for (const model of ir.models) {
    if (model.description) {
      lines.push(`// ${model.name}: ${model.description.replace(/\n/g, ' ')}`);
    }
    lines.push(`type ${model.name} struct {`);
    for (const prop of model.properties) {
      const omit = prop.required ? '' : ',omitempty';
      lines.push(`\t${prop.pascalName} ${goType(prop.type, true)} \`json:"${prop.name}${omit}"\``);
    }
    lines.push('}');
    lines.push('');
  }

  return lines.join('\n');
}

function renderWebhooks() {
  return `// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

package pahventure

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"net/http"
	"strconv"
	"strings"
	"time"
)

// WebhookVerifyOptions configures constant-time signature verification for incoming webhooks.
type WebhookVerifyOptions struct {
	Payload          []byte
	Headers          http.Header
	Secret           string
	Format           string // "pvm" (default), "stripe", "standard_webhooks", "github", or "bearer"
	SignatureHeader  string // Optional custom signature header name
	ToleranceSeconds int64  // Defaults to 300 (5 minutes)
	NowSeconds       int64  // Optional reference Unix timestamp (defaults to time.Now().Unix())
}

func decodeStandardSecret(secret string) []byte {
	trimmed := strings.TrimSpace(secret)
	if strings.HasPrefix(trimmed, "whsec_") {
		raw := strings.TrimPrefix(trimmed, "whsec_")
		for _, enc := range []*base64.Encoding{base64.StdEncoding, base64.RawStdEncoding, base64.RawURLEncoding} {
			if decoded, err := enc.DecodeString(raw); err == nil && len(decoded) > 0 {
				return decoded
			}
		}
	}
	return []byte(trimmed)
}

func normalizeBearerSecret(secret string) string {
	trimmed := strings.TrimSpace(secret)
	if len(trimmed) > 7 && strings.EqualFold(trimmed[:7], "bearer ") {
		return strings.TrimSpace(trimmed[7:])
	}
	return trimmed
}

func abs64(v int64) int64 {
	if v < 0 {
		return -v
	}
	return v
}

// VerifyWebhookSignature verifies an incoming Pah Venture Messaging webhook in constant time.
func VerifyWebhookSignature(opts WebhookVerifyOptions) bool {
	format := opts.Format
	if format == "" {
		format = "pvm"
	}
	tolerance := opts.ToleranceSeconds
	if tolerance <= 0 {
		tolerance = 300
	}
	now := opts.NowSeconds
	if now == 0 {
		now = time.Now().Unix()
	}

	switch format {
	case "pvm", "stripe":
		hdrName := "X-PVM-Signature-256"
		if format == "stripe" {
			hdrName = "Stripe-Signature"
		}
		if opts.SignatureHeader != "" {
			hdrName = opts.SignatureHeader
		}
		headerVal := opts.Headers.Get(hdrName)
		if headerVal == "" && format == "pvm" && opts.SignatureHeader == "" {
			headerVal = opts.Headers.Get("X-Pah-Signature-256")
		}
		if headerVal == "" {
			return false
		}
		var ts int64
		hasTs := false
		var sigs []string
		for _, part := range strings.Split(headerVal, ",") {
			kv := strings.SplitN(part, "=", 2)
			if len(kv) != 2 {
				continue
			}
			k := strings.TrimSpace(kv[0])
			v := strings.TrimSpace(kv[1])
			if k == "t" {
				if parsed, err := strconv.ParseInt(v, 10, 64); err == nil {
					ts = parsed
					hasTs = true
				}
			} else if k == "v1" && v != "" {
				sigs = append(sigs, v)
			}
		}
		if !hasTs || len(sigs) == 0 || abs64(now-ts) > tolerance {
			return false
		}
		mac := hmac.New(sha256.New, []byte(opts.Secret))
		mac.Write([]byte(strconv.FormatInt(ts, 10)))
		mac.Write([]byte("."))
		mac.Write(opts.Payload)
		expected := hex.EncodeToString(mac.Sum(nil))
		for _, candidate := range sigs {
			if hmac.Equal([]byte(candidate), []byte(expected)) {
				return true
			}
		}
		return false

	case "standard_webhooks":
		whID := opts.Headers.Get("webhook-id")
		whTs := opts.Headers.Get("webhook-timestamp")
		sigHdr := "webhook-signature"
		if opts.SignatureHeader != "" {
			sigHdr = opts.SignatureHeader
		}
		whSig := opts.Headers.Get(sigHdr)
		if whID == "" || whTs == "" || whSig == "" {
			return false
		}
		ts, err := strconv.ParseInt(strings.TrimSpace(whTs), 10, 64)
		if err != nil || abs64(now-ts) > tolerance {
			return false
		}
		key := decodeStandardSecret(opts.Secret)
		mac := hmac.New(sha256.New, key)
		mac.Write([]byte(whID))
		mac.Write([]byte("."))
		mac.Write([]byte(strconv.FormatInt(ts, 10)))
		mac.Write([]byte("."))
		mac.Write(opts.Payload)
		expected := "v1," + base64.StdEncoding.EncodeToString(mac.Sum(nil))
		for _, candidate := range strings.Fields(whSig) {
			if hmac.Equal([]byte(candidate), []byte(expected)) {
				return true
			}
		}
		return false

	case "github":
		hdrName := "X-Hub-Signature-256"
		if opts.SignatureHeader != "" {
			hdrName = opts.SignatureHeader
		}
		headerVal := strings.TrimSpace(opts.Headers.Get(hdrName))
		if headerVal == "" {
			return false
		}
		mac := hmac.New(sha256.New, []byte(opts.Secret))
		mac.Write(opts.Payload)
		expected := "sha256=" + hex.EncodeToString(mac.Sum(nil))
		return hmac.Equal([]byte(headerVal), []byte(expected))

	case "bearer":
		auth := strings.TrimSpace(opts.Headers.Get("Authorization"))
		if auth == "" {
			return false
		}
		expected := "Bearer " + normalizeBearerSecret(opts.Secret)
		return hmac.Equal([]byte(auth), []byte(expected))

	default:
		return false
	}
}
`;
}

function renderGoOperation(res, op) {
  const args = ['ctx context.Context'];
  for (const p of op.pathParams) {
    args.push(`${goParamName(p.camelName)} ${goType(p.type)}`);
  }
  if (op.hasBody) {
    const bt = op.bodyType.kind === 'ref' ? `*${op.bodyType.name}` : goType(op.bodyType);
    args.push(`body ${bt}`);
  }
  let queryStructDef = '';
  if (op.queryParams.length > 0) {
    const qName = `${res.pascalName}${op.methodPascal}Params`;
    const fields = op.queryParams
      .map((q) => `\t${q.pascalName} ${goType(q.type)}`)
      .join('\n');
    queryStructDef = `type ${qName} struct {\n${fields}\n}\n\n`;
    args.push(`params *${qName}`);
  }

  let pathCode = `"${op.path}"`;
  if (op.pathParams.length > 0) {
    let fmtStr = op.path;
    const fmtArgs = [];
    for (const p of op.pathParams) {
      fmtStr = fmtStr.replace(`{${p.name}}`, '%s');
      fmtArgs.push(`url.PathEscape(${goParamName(p.camelName)})`);
    }
    pathCode = `fmt.Sprintf("${fmtStr}", ${fmtArgs.join(', ')})`;
  }

  const queryLines = [];
  if (op.queryParams.length > 0) {
    queryLines.push('\tq := url.Values{}');
    queryLines.push('\tif params != nil {');
    for (const q of op.queryParams) {
      if (q.type.kind === 'string') {
        queryLines.push(`\t\tif params.${q.pascalName} != "" { q.Set("${q.name}", params.${q.pascalName}) }`);
      } else if (q.type.kind === 'integer') {
        queryLines.push(`\t\tif params.${q.pascalName} != 0 { q.Set("${q.name}", strconv.FormatInt(params.${q.pascalName}, 10)) }`);
      } else {
        queryLines.push(`\t\tq.Set("${q.name}", fmt.Sprint(params.${q.pascalName}))`);
      }
    }
    queryLines.push('\t}');
  }
  const qArg = op.queryParams.length > 0 ? 'q' : 'nil';
  const bodyArg = op.hasBody ? 'body' : 'nil';

  const comment = op.summary ? `// ${op.methodPascal}: ${op.summary.replace(/\n/g, ' ')}\n` : '';
  if (op.isBinaryResponse) {
    return `${queryStructDef}${comment}func (s *${res.pascalName}Service) ${op.methodPascal}(${args.join(', ')}) ([]byte, error) {
${queryLines.join('\n')}${queryLines.length ? '\n' : ''}\treturn s.client.doBinary(ctx, "${op.httpMethod}", ${pathCode}, ${qArg})
}`;
  }

  const isRefRes = op.responseType.kind === 'ref';
  const retType = isRefRes ? `*${op.responseType.name}` : goType(op.responseType);
  const outDecl = isRefRes ? `var out ${op.responseType.name}` : `var out ${retType}`;
  const retExpr = isRefRes ? '&out, nil' : 'out, nil';

  return `${queryStructDef}${comment}func (s *${res.pascalName}Service) ${op.methodPascal}(${args.join(', ')}) (${retType}, error) {
${queryLines.join('\n')}${queryLines.length ? '\n' : ''}\t${outDecl}
\tif err := s.client.doJSON(ctx, "${op.httpMethod}", ${pathCode}, ${qArg}, ${bodyArg}, &out); err != nil {
\t\treturn nil, err
\t}
\treturn ${retExpr}
}`;
}

function renderGoExtras(tag) {
  if (tag === 'Messages') {
    return `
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
}`;
  }

  if (tag === 'Media') {
    return `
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
}`;
  }

  if (tag === 'Webhooks') {
    return `
// VerifySignature verifies an incoming webhook request signature in constant time.
func (s *WebhooksService) VerifySignature(opts WebhookVerifyOptions) bool {
	return VerifyWebhookSignature(opts)
}`;
  }

  return '';
}

function renderClient(ir) {
  const serviceStructs = ir.resources
    .map((res) => {
      const ops = res.operations.map((op) => renderGoOperation(res, op)).join('\n\n');
      const extras = renderGoExtras(res.tag);
      return `type ${res.pascalName}Service struct{ client *Client }\n\n${ops}${extras}`;
    })
    .join('\n\n');

  const clientFields = ir.resources.map((r) => `\t${r.pascalName} *${r.pascalName}Service`).join('\n');
  const clientInits = ir.resources.map((r) => `\tc.${r.pascalName} = &${r.pascalName}Service{client: c}`).join('\n');

  return `// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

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
const DefaultBaseURL = ${JSON.stringify(ir.baseUrl)}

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

${clientFields}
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
${clientInits}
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
	req.Header.Set("User-Agent", "pahventure-messaging-go/${ir.version}")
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
	req.Header.Set("User-Agent", "pahventure-messaging-go/${ir.version}")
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

${serviceStructs}
`;
}

function renderTest() {
  return `package pahventure

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

func TestSendTextAndAuthHeader(t *testing.T) {
	var gotAuth, gotPath string
	var gotBody map[string]any

	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotAuth = r.Header.Get("Authorization")
		gotPath = r.URL.Path
		_ = json.NewDecoder(r.Body).Decode(&gotBody)
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(\`{"message_id":"msg_go","wamid":"wamid.go1","cursor_seq":11}\`))
	}))
	defer srv.Close()

	client := NewClient("pvm_go_key", WithBaseURL(srv.URL))
	resp, err := client.Messages.SendText(context.Background(), "111222", "573001234567", "Hola Go")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if gotAuth != "Bearer pvm_go_key" {
		t.Fatalf("expected Bearer auth, got %q", gotAuth)
	}
	if gotPath != "/v1/lines/111222/messages" {
		t.Fatalf("unexpected path: %s", gotPath)
	}
	if resp.Wamid != "wamid.go1" || resp.CursorSeq != 11 {
		t.Fatalf("unexpected resp: %+v", resp)
	}
}

func TestUploadFileThreeStep(t *testing.T) {
	var uploaded []byte
	var srvURL string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch {
		case r.Method == http.MethodPost && r.URL.Path == "/v1/media/uploads/prepare":
			w.WriteHeader(http.StatusCreated)
			_ = json.NewEncoder(w).Encode(map[string]any{
				"upload_id":  "upl_go1",
				"method":     "PUT",
				"upload_url": srvURL + "/put/upl_go1",
				"headers":    map[string]string{"Content-Type": "image/webp"},
			})
		case r.Method == http.MethodPut && r.URL.Path == "/put/upl_go1":
			uploaded, _ = io.ReadAll(r.Body)
			w.WriteHeader(http.StatusOK)
		case r.Method == http.MethodPost && r.URL.Path == "/v1/media/uploads/upl_go1/finalize":
			_ = json.NewEncoder(w).Encode(map[string]any{
				"ok": true, "file_id": "fil_go1", "upload_id": "upl_go1", "byte_len": len(uploaded),
			})
		default:
			w.WriteHeader(http.StatusNotFound)
		}
	}))
	defer srv.Close()
	srvURL = srv.URL

	client := NewClient("pvm_go_key", WithBaseURL(srv.URL))
	res, err := client.Media.UploadFile(context.Background(), []byte("RIFFwebp"), UploadFileInput{
		FileName: "sticker.webp",
		MimeType: "image/webp",
		Kind:     "sticker",
	})
	if err != nil {
		t.Fatalf("upload failed: %v", err)
	}
	if res.FileId != "fil_go1" || string(uploaded) != "RIFFwebp" {
		t.Fatalf("unexpected upload result: %+v, bytes=%q", res, string(uploaded))
	}
}

func TestAPIErrorParsing(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusUnauthorized)
		_, _ = w.Write([]byte(\`{"error":"unauthorized","message":"Bad token","request_id":"req_go"}\`))
	}))
	defer srv.Close()

	client := NewClient("bad", WithBaseURL(srv.URL))
	_, err := client.Lines.List(context.Background())
	var apiErr *APIError
	if !errors.As(err, &apiErr) {
		t.Fatalf("expected *APIError, got %T", err)
	}
	if apiErr.Status != 401 || apiErr.Code != "unauthorized" || apiErr.RequestID != "req_go" {
		t.Fatalf("unexpected APIError: %+v", apiErr)
	}
}

func TestVerifyAllWebhookFormats(t *testing.T) {
	payload := []byte(\`{"event":"message.inbound"}\`)
	var now int64 = 1770000000
	rawTestKey := []byte("pvm-unit-test-signing-key")
	secret := "whsec_" + base64.StdEncoding.EncodeToString(rawTestKey)

	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte("1770000000."))
	mac.Write(payload)
	pvmHex := hex.EncodeToString(mac.Sum(nil))

	h1 := http.Header{}
	h1.Set("X-PVM-Signature-256", "t=1770000000,v1="+pvmHex)
	if !VerifyWebhookSignature(WebhookVerifyOptions{Payload: payload, Headers: h1, Secret: secret, Format: "pvm", NowSeconds: now + 5}) {
		t.Fatal("pvm signature should verify")
	}
	if VerifyWebhookSignature(WebhookVerifyOptions{Payload: payload, Headers: h1, Secret: secret, Format: "pvm", NowSeconds: now + 900}) {
		t.Fatal("expired pvm signature should fail")
	}

	h2 := http.Header{}
	h2.Set("Stripe-Signature", "t=1770000000,v1="+pvmHex)
	if !VerifyWebhookSignature(WebhookVerifyOptions{Payload: payload, Headers: h2, Secret: secret, Format: "stripe", NowSeconds: now}) {
		t.Fatal("stripe signature should verify")
	}

	stdKey, _ := base64.StdEncoding.DecodeString(secret[6:])
	stdMac := hmac.New(sha256.New, stdKey)
	stdMac.Write([]byte("dlv_1.1770000000."))
	stdMac.Write(payload)
	h3 := http.Header{}
	h3.Set("webhook-id", "dlv_1")
	h3.Set("webhook-timestamp", "1770000000")
	h3.Set("webhook-signature", "v1,"+base64.StdEncoding.EncodeToString(stdMac.Sum(nil)))
	if !VerifyWebhookSignature(WebhookVerifyOptions{Payload: payload, Headers: h3, Secret: secret, Format: "standard_webhooks", NowSeconds: now}) {
		t.Fatal("standard_webhooks signature should verify")
	}

	ghMac := hmac.New(sha256.New, []byte(secret))
	ghMac.Write(payload)
	h4 := http.Header{}
	h4.Set("X-Hub-Signature-256", "sha256="+hex.EncodeToString(ghMac.Sum(nil)))
	if !VerifyWebhookSignature(WebhookVerifyOptions{Payload: payload, Headers: h4, Secret: secret, Format: "github"}) {
		t.Fatal("github signature should verify")
	}

	urlSafeKey := []byte{0xfb, 0xff, 0xbf, 0xfe, 0x3e, 0x7f, 0x01, 0x02, 0x03, 0x04}
	urlSafeSecret := "whsec" + "_" + base64.RawURLEncoding.EncodeToString(urlSafeKey)
	urlMac := hmac.New(sha256.New, urlSafeKey)
	urlMac.Write([]byte("dlv_2.1770000000."))
	urlMac.Write(payload)
	h3u := http.Header{}
	h3u.Set("webhook-id", "dlv_2")
	h3u.Set("webhook-timestamp", "1770000000")
	h3u.Set("webhook-signature", "v1,"+base64.StdEncoding.EncodeToString(urlMac.Sum(nil)))
	if !VerifyWebhookSignature(WebhookVerifyOptions{Payload: payload, Headers: h3u, Secret: urlSafeSecret, Format: "standard_webhooks", NowSeconds: now}) {
		t.Fatal("standard_webhooks URL-safe unpadded signature should verify")
	}

	h5 := http.Header{}
	h5.Set("Authorization", "Bearer tok_go_123")
	if !VerifyWebhookSignature(WebhookVerifyOptions{Payload: payload, Headers: h5, Secret: "tok_go_123", Format: "bearer"}) {
		t.Fatal("bearer signature should verify")
	}
}

func TestTypedNilBodyOmitted(t *testing.T) {
	var gotBody []byte
	var gotContentType string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotContentType = r.Header.Get("Content-Type")
		gotBody, _ = io.ReadAll(r.Body)
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(\`{"ok":true}\`))
	}))
	defer srv.Close()

	client := NewClient("pvm_go_key", WithBaseURL(srv.URL))
	if _, err := client.Messages.MarkRead(context.Background(), "111222", "wamid.1", nil); err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if len(gotBody) != 0 {
		t.Fatalf("expected empty request body for typed-nil pointer, got %q", string(gotBody))
	}
	if gotContentType != "" {
		t.Fatalf("expected empty Content-Type for omitted body, got %q", gotContentType)
	}
}

func TestWithTimeoutDoesNotMutateCallerClient(t *testing.T) {
	custom := &http.Client{Timeout: 5 * time.Second}
	client := NewClient("pvm_go_key", WithHTTPClient(custom), WithTimeout(12*time.Second))
	if custom.Timeout != 5*time.Second {
		t.Fatalf("expected caller *http.Client timeout unchanged (5s), got %v", custom.Timeout)
	}
	if client.httpClient == custom {
		t.Fatal("expected WithTimeout to clone *http.Client")
	}
	if client.httpClient.Timeout != 12*time.Second {
		t.Fatalf("expected client timeout 12s, got %v", client.httpClient.Timeout)
	}
}
`;
}

function renderReadme(ir) {
  return `# Pah Venture Messaging — Go SDK

Official, zero-dependency Go 1.21+ client generated from the [Pah Venture Messaging OpenAPI 3.1 specification](${ir.baseUrl}/v1/openapi.json).

- **Zero external dependencies** — Go standard library only
- **Context-first API** (\`context.Context\` on every request)
- **Built-in 3-step media uploader** (\`client.Media.UploadFile\`) with SHA-256 verification
- **Constant-time webhook signature verification** for all 5 formats (\`pvm\`, \`stripe\`, \`standard_webhooks\`, \`github\`, \`bearer\`)

## Installation

\`\`\`bash
go get github.com/PahVenture/messaging-sdks/go@latest
\`\`\`

## Quickstart

\`\`\`go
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
\`\`\`

## Resources Included

${ir.resources.map((r) => `- \`client.${r.pascalName}\` — ${r.operations.map((o) => `\`${o.methodPascal}()\``).join(', ')}`).join('\n')}

## Documentation

Full Developer Docs: ${ir.baseUrl}/en/developers/
`;
}

export function generateGoSdk(ir, outDir) {
  const dir = join(outDir, 'go');
  writeText(dir, 'go.mod', renderGoMod());
  writeText(dir, 'models.go', renderModels(ir));
  writeText(dir, 'webhooks.go', renderWebhooks());
  writeText(dir, 'client.go', renderClient(ir));
  writeText(dir, 'client_test.go', renderTest());
  writeText(dir, 'README.md', renderReadme(ir));
  return { language: 'go', dir };
}
