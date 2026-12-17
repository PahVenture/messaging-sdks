<?php
// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

declare(strict_types=1);

namespace PahVenture\Messaging;

final class WebhookVerifier
{
    /**
     * Verify an incoming Pah Venture Messaging webhook signature in constant time.
     * Supports all 5 formats: pvm, stripe, standard_webhooks, github, and bearer.
     *
     * @param array<string, string|array<int, string>> $headers
     */
    public static function verify(
        string $payload,
        array $headers,
        string $secret,
        string $format = 'pvm',
        ?string $signatureHeader = null,
        int $toleranceSeconds = 300,
        ?int $nowSeconds = null,
    ): bool {
        $now = $nowSeconds ?? time();

        if ($format === 'pvm' || $format === 'stripe') {
            $defaultHdr = $format === 'stripe' ? 'stripe-signature' : 'x-pvm-signature-256';
            $headerVal = ($signatureHeader !== null ? self::getHeader($headers, $signatureHeader) : null)
                ?? self::getHeader($headers, $defaultHdr)
                ?? ($format === 'pvm' ? self::getHeader($headers, 'x-pah-signature-256') : null);
            if ($headerVal === null) {
                return false;
            }
            $ts = null;
            $sigs = [];
            foreach (explode(',', $headerVal) as $part) {
                $kv = explode('=', $part, 2);
                if (count($kv) !== 2) {
                    continue;
                }
                $k = trim($kv[0]);
                $v = trim($kv[1]);
                if ($k === 't' && ctype_digit($v)) {
                    $ts = (int) $v;
                } elseif ($k === 'v1' && $v !== '') {
                    $sigs[] = $v;
                }
            }
            if ($ts === null || $sigs === [] || abs($now - $ts) > $toleranceSeconds) {
                return false;
            }
            $expected = hash_hmac('sha256', $ts . '.' . $payload, $secret);
            foreach ($sigs as $cand) {
                if (hash_equals($expected, $cand)) {
                    return true;
                }
            }
            return false;
        }

        if ($format === 'standard_webhooks') {
            $whId = self::getHeader($headers, 'webhook-id');
            $whTs = self::getHeader($headers, 'webhook-timestamp');
            $whSig = ($signatureHeader !== null ? self::getHeader($headers, $signatureHeader) : null)
                ?? self::getHeader($headers, 'webhook-signature');
            if ($whId === null || $whTs === null || $whSig === null || !ctype_digit(trim($whTs))) {
                return false;
            }
            $ts = (int) trim($whTs);
            if (abs($now - $ts) > $toleranceSeconds) {
                return false;
            }
            $key = self::decodeStandardSecret($secret);
            $expected = 'v1,' . base64_encode(hash_hmac('sha256', $whId . '.' . $ts . '.' . $payload, $key, true));
            foreach (preg_split('/\s+/', trim($whSig)) ?: [] as $cand) {
                if (hash_equals($expected, $cand)) {
                    return true;
                }
            }
            return false;
        }

        if ($format === 'github') {
            $headerVal = ($signatureHeader !== null ? self::getHeader($headers, $signatureHeader) : null)
                ?? self::getHeader($headers, 'x-hub-signature-256');
            if ($headerVal === null) {
                return false;
            }
            $expected = 'sha256=' . hash_hmac('sha256', $payload, $secret);
            return hash_equals($expected, trim($headerVal));
        }

        if ($format === 'bearer') {
            $auth = self::getHeader($headers, 'authorization');
            if ($auth === null) {
                return false;
            }
            $trimmed = trim($secret);
            if (strlen($trimmed) > 7 && strcasecmp(substr($trimmed, 0, 7), 'bearer ') === 0) {
                $trimmed = trim(substr($trimmed, 7));
            }
            return hash_equals('Bearer ' . $trimmed, trim($auth));
        }

        return false;
    }

    /** @param array<string, string|array<int, string>> $headers */
    private static function getHeader(array $headers, string $name): ?string
    {
        $target = strtolower($name);
        foreach ($headers as $k => $v) {
            if (strtolower((string) $k) === $target) {
                return is_array($v) ? (string) ($v[0] ?? '') : (string) $v;
            }
        }
        return null;
    }

    private static function decodeStandardSecret(string $secret): string
    {
        $trimmed = trim($secret);
        if (str_starts_with($trimmed, 'whsec_')) {
            $raw = substr($trimmed, 6);
            if ($raw !== '') {
                if (strlen($raw) % 4 === 0 && preg_match('~^[A-Za-z0-9+/=]+$~D', $raw) === 1) {
                    $decoded = base64_decode($raw, true);
                    if ($decoded !== false && $decoded !== '' && base64_encode($decoded) === $raw) {
                        return $decoded;
                    }
                }
                if (!str_contains($raw, '=') && strlen($raw) % 4 !== 1) {
                    $pad = str_repeat('=', (4 - (strlen($raw) % 4)) % 4);
                    if (preg_match('~^[A-Za-z0-9+/]+$~D', $raw) === 1) {
                        $decoded = base64_decode($raw . $pad, true);
                        if ($decoded !== false && $decoded !== '' && rtrim(base64_encode($decoded), '=') === $raw) {
                            return $decoded;
                        }
                    }
                    if (preg_match('~^[A-Za-z0-9_-]+$~D', $raw) === 1) {
                        $decoded = base64_decode(strtr($raw, '-_', '+/') . $pad, true);
                        if ($decoded !== false && $decoded !== '' && rtrim(strtr(base64_encode($decoded), '+/', '-_'), '=') === $raw) {
                            return $decoded;
                        }
                    }
                }
            }
        }
        return $trimmed;
    }
}
