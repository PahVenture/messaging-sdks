// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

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
