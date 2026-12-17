// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

public final class WebhookVerifier {
    private WebhookVerifier() {}

    public static boolean verify(byte[] payload, Map<String, String> headers, String secret, String format) {
        return verify(payload, headers, secret, format, null, 300L, Instant.now().getEpochSecond());
    }

    public static boolean verify(
            byte[] payload,
            Map<String, String> headers,
            String secret,
            String format,
            String signatureHeader,
            long toleranceSeconds,
            long nowSeconds) {
        String fmt = (format == null || format.isBlank()) ? "pvm" : format;
        long tol = toleranceSeconds > 0 ? toleranceSeconds : 300L;

        if ("pvm".equals(fmt) || "stripe".equals(fmt)) {
            String defaultHdr = "stripe".equals(fmt) ? "stripe-signature" : "x-pvm-signature-256";
            String headerVal = signatureHeader != null ? getHeader(headers, signatureHeader) : null;
            if (headerVal == null) headerVal = getHeader(headers, defaultHdr);
            if (headerVal == null && "pvm".equals(fmt)) headerVal = getHeader(headers, "x-pah-signature-256");
            if (headerVal == null) return false;

            Long ts = null;
            List<String> sigs = new ArrayList<>();
            for (String part : headerVal.split(",")) {
                int idx = part.indexOf('=');
                if (idx <= 0) continue;
                String k = part.substring(0, idx).trim();
                String v = part.substring(idx + 1).trim();
                if ("t".equals(k)) {
                    try {
                        ts = Long.parseLong(v);
                    } catch (NumberFormatException ignored) {
                        return false;
                    }
                } else if ("v1".equals(k) && !v.isEmpty()) {
                    sigs.add(v);
                }
            }
            if (ts == null || sigs.isEmpty() || Math.abs(nowSeconds - ts) > tol) return false;
            byte[] prefix = (ts + ".").getBytes(StandardCharsets.UTF_8);
            byte[] expected = hex(hmacSha256(secret.getBytes(StandardCharsets.UTF_8), concat(prefix, payload)))
                    .getBytes(StandardCharsets.UTF_8);
            for (String cand : sigs) {
                if (MessageDigest.isEqual(cand.getBytes(StandardCharsets.UTF_8), expected)) return true;
            }
            return false;
        }

        if ("standard_webhooks".equals(fmt)) {
            String whId = getHeader(headers, "webhook-id");
            String whTs = getHeader(headers, "webhook-timestamp");
            String whSig = signatureHeader != null ? getHeader(headers, signatureHeader) : getHeader(headers, "webhook-signature");
            if (whId == null || whTs == null || whSig == null) return false;
            long ts;
            try {
                ts = Long.parseLong(whTs.trim());
            } catch (NumberFormatException ignored) {
                return false;
            }
            if (Math.abs(nowSeconds - ts) > tol) return false;
            byte[] key = decodeStandardSecret(secret);
            byte[] prefix = (whId + "." + ts + ".").getBytes(StandardCharsets.UTF_8);
            String expected = "v1," + Base64.getEncoder().encodeToString(hmacSha256(key, concat(prefix, payload)));
            for (String cand : whSig.trim().split("\\s+")) {
                if (MessageDigest.isEqual(cand.getBytes(StandardCharsets.UTF_8), expected.getBytes(StandardCharsets.UTF_8))) {
                    return true;
                }
            }
            return false;
        }

        if ("github".equals(fmt)) {
            String headerVal = signatureHeader != null ? getHeader(headers, signatureHeader) : getHeader(headers, "x-hub-signature-256");
            if (headerVal == null) return false;
            String expected = "sha256=" + hex(hmacSha256(secret.getBytes(StandardCharsets.UTF_8), payload));
            return MessageDigest.isEqual(headerVal.trim().getBytes(StandardCharsets.UTF_8), expected.getBytes(StandardCharsets.UTF_8));
        }

        if ("bearer".equals(fmt)) {
            String auth = getHeader(headers, "authorization");
            if (auth == null) return false;
            String trimmed = secret.trim();
            if (trimmed.length() > 7 && trimmed.substring(0, 7).equalsIgnoreCase("bearer ")) {
                trimmed = trimmed.substring(7).trim();
            }
            String expected = "Bearer " + trimmed;
            return MessageDigest.isEqual(auth.trim().getBytes(StandardCharsets.UTF_8), expected.getBytes(StandardCharsets.UTF_8));
        }

        return false;
    }

    private static String getHeader(Map<String, String> headers, String name) {
        if (headers == null || name == null) return null;
        for (Map.Entry<String, String> e : headers.entrySet()) {
            if (e.getKey() != null && e.getKey().equalsIgnoreCase(name)) return e.getValue();
        }
        return null;
    }

    private static byte[] decodeStandardSecret(String secret) {
        String trimmed = secret.trim();
        if (trimmed.startsWith("whsec_")) {
            String raw = trimmed.substring(6);
            if (!raw.isEmpty()) {
                if (raw.length() % 4 == 0) {
                    try {
                        byte[] decoded = Base64.getDecoder().decode(raw);
                        if (decoded.length > 0 && Base64.getEncoder().encodeToString(decoded).equals(raw)) {
                            return decoded;
                        }
                    } catch (IllegalArgumentException ignored) {}
                }
                if (raw.indexOf('=') < 0 && raw.length() % 4 != 1) {
                    try {
                        byte[] decoded = Base64.getDecoder().decode(raw);
                        if (decoded.length > 0 && Base64.getEncoder().withoutPadding().encodeToString(decoded).equals(raw)) {
                            return decoded;
                        }
                    } catch (IllegalArgumentException ignored) {}
                    try {
                        byte[] decoded = Base64.getUrlDecoder().decode(raw);
                        if (decoded.length > 0 && Base64.getUrlEncoder().withoutPadding().encodeToString(decoded).equals(raw)) {
                            return decoded;
                        }
                    } catch (IllegalArgumentException ignored) {}
                }
            }
        }
        return trimmed.getBytes(StandardCharsets.UTF_8);
    }

    private static byte[] hmacSha256(byte[] key, byte[] data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key, "HmacSHA256"));
            return mac.doFinal(data);
        } catch (Exception e) {
            throw new IllegalStateException("HMAC-SHA256 unavailable", e);
        }
    }

    private static byte[] concat(byte[] a, byte[] b) {
        byte[] out = new byte[a.length + b.length];
        System.arraycopy(a, 0, out, 0, a.length);
        System.arraycopy(b, 0, out, a.length, b.length);
        return out;
    }

    private static String hex(byte[] bytes) {
        StringBuilder sb = new StringBuilder(bytes.length * 2);
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }
}
