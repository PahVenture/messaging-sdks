// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { WebhookSignatureFormat } from './types.js';

export interface VerifyWebhookOptions {
  /** Raw UTF-8 request body string or exact bytes received over HTTP (do not re-serialize parsed JSON). */
  payload: string | Uint8Array;
  /** Incoming HTTP headers object (matched case-insensitively). */
  headers: Record<string, string | string[] | undefined>;
  /** Signing secret configured for the webhook endpoint. */
  secret: string;
  /** Signature format configured on the endpoint. Defaults to "pvm". */
  format?: WebhookSignatureFormat;
  /** Optional custom signature header name (overrides default header lookup for pvm/stripe/github). */
  signatureHeader?: string;
  /** Replay window tolerance in seconds for timestamped signatures. Defaults to 300 (5 minutes). */
  toleranceSeconds?: number;
  /** Optional reference Unix timestamp in seconds (primarily for deterministic unit testing). */
  nowSeconds?: number;
}

function getHeader(headers: Record<string, string | string[] | undefined>, name: string): string | undefined {
  const target = name.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === target) {
      if (Array.isArray(v)) return v[0];
      return v;
    }
  }
  return undefined;
}

function safeEqualUtf8(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function decodeStandardSecret(secret: string): Buffer {
  const trimmed = secret.trim();
  if (trimmed.startsWith('whsec_')) {
    const raw = trimmed.slice(6);
    if (raw.length > 0) {
      if (raw.length % 4 === 0 && /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(raw)) {
        const decoded = Buffer.from(raw, 'base64');
        if (decoded.length > 0 && decoded.toString('base64') === raw) return decoded;
      }
      if (raw.length % 4 !== 1 && /^[A-Za-z0-9+/]+$/.test(raw)) {
        const padded = raw + '='.repeat((4 - (raw.length % 4)) % 4);
        const decoded = Buffer.from(padded, 'base64');
        if (decoded.length > 0 && decoded.toString('base64').replace(/=+$/, '') === raw) return decoded;
      }
      if (raw.length % 4 !== 1 && /^[A-Za-z0-9_-]+$/.test(raw)) {
        const decoded = Buffer.from(raw, 'base64url');
        if (decoded.length > 0 && decoded.toString('base64url') === raw) return decoded;
      }
    }
  }
  return Buffer.from(trimmed, 'utf8');
}

function normalizeBearerSecret(secret: string): string {
  const trimmed = secret.trim();
  return trimmed.toLowerCase().startsWith('bearer ') ? trimmed.slice(7).trim() : trimmed;
}

/**
 * Verifies an incoming Pah Venture Messaging webhook request in constant time.
 * Supports all 5 signature formats: `pvm`, `stripe`, `standard_webhooks`, `github`, and `bearer`.
 */
export function verifyWebhookSignature(options: VerifyWebhookOptions): boolean {
  const format = options.format ?? 'pvm';
  const tolerance = options.toleranceSeconds ?? 300;
  const nowSecs = options.nowSeconds ?? Math.floor(Date.now() / 1000);
  const rawBody = typeof options.payload === 'string'
    ? Buffer.from(options.payload, 'utf8')
    : Buffer.from(options.payload);

  if (format === 'pvm' || format === 'stripe') {
    const defaultHeader = format === 'stripe' ? 'stripe-signature' : 'x-pvm-signature-256';
    const headerVal =
      (options.signatureHeader ? getHeader(options.headers, options.signatureHeader) : undefined) ??
      getHeader(options.headers, defaultHeader) ??
      (format === 'pvm' ? getHeader(options.headers, 'x-pah-signature-256') : undefined);
    if (!headerVal) return false;

    let ts: number | null = null;
    const v1Sigs: string[] = [];
    for (const part of headerVal.split(',')) {
      const idx = part.indexOf('=');
      if (idx === -1) continue;
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      if (k === 't') {
        const parsed = Number.parseInt(v, 10);
        if (Number.isFinite(parsed)) ts = parsed;
      } else if (k === 'v1' && v) {
        v1Sigs.push(v);
      }
    }
    if (ts === null || v1Sigs.length === 0) return false;
    if (Math.abs(nowSecs - ts) > tolerance) return false;

    const expected = createHmac('sha256', Buffer.from(options.secret, 'utf8'))
      .update(String(ts))
      .update('.')
      .update(rawBody)
      .digest('hex');

    return v1Sigs.some((candidate) => safeEqualUtf8(candidate, expected));
  }

  if (format === 'standard_webhooks') {
    const webhookId = getHeader(options.headers, 'webhook-id');
    const webhookTs = getHeader(options.headers, 'webhook-timestamp');
    const webhookSig =
      (options.signatureHeader ? getHeader(options.headers, options.signatureHeader) : undefined) ??
      getHeader(options.headers, 'webhook-signature');
    if (!webhookId || !webhookTs || !webhookSig) return false;

    const ts = Number.parseInt(webhookTs.trim(), 10);
    if (!Number.isFinite(ts) || Math.abs(nowSecs - ts) > tolerance) return false;

    const key = decodeStandardSecret(options.secret);
    const expectedB64 = createHmac('sha256', key)
      .update(webhookId)
      .update('.')
      .update(String(ts))
      .update('.')
      .update(rawBody)
      .digest('base64');
    const expected = `v1,${expectedB64}`;

    return webhookSig
      .trim()
      .split(/\s+/)
      .some((candidate) => safeEqualUtf8(candidate, expected));
  }

  if (format === 'github') {
    const headerVal =
      (options.signatureHeader ? getHeader(options.headers, options.signatureHeader) : undefined) ??
      getHeader(options.headers, 'x-hub-signature-256');
    if (!headerVal) return false;

    const expected =
      'sha256=' +
      createHmac('sha256', Buffer.from(options.secret, 'utf8'))
        .update(rawBody)
        .digest('hex');
    return safeEqualUtf8(headerVal.trim(), expected);
  }

  if (format === 'bearer') {
    const auth = getHeader(options.headers, 'authorization');
    if (!auth) return false;
    const expected = `Bearer ${normalizeBearerSecret(options.secret)}`;
    return safeEqualUtf8(auth.trim(), expected);
  }

  return false;
}
