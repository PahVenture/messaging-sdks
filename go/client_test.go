package pahventure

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
		_, _ = w.Write([]byte(`{"message_id":"msg_go","wamid":"wamid.go1","cursor_seq":11}`))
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
		_, _ = w.Write([]byte(`{"error":"unauthorized","message":"Bad token","request_id":"req_go"}`))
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
	payload := []byte(`{"event":"message.inbound"}`)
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
		_, _ = w.Write([]byte(`{"ok":true}`))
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
