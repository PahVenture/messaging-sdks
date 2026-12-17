import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';

function writeText(root, relPath, content) {
  const full = join(root, relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content, 'utf8');
}

function tsType(t) {
  if (!t) return 'unknown';
  switch (t.kind) {
    case 'string':
      return t.enum ? t.enum.map((v) => JSON.stringify(v)).join(' | ') : 'string';
    case 'integer':
    case 'number':
      return t.enum ? t.enum.join(' | ') : 'number';
    case 'boolean':
      return 'boolean';
    case 'ref':
      return t.name;
    case 'array':
      return `Array<${tsType(t.itemType)}>`;
    case 'map':
      return `Record<string, ${tsType(t.valueType)}>`;
    case 'binary':
      return 'Uint8Array';
    default:
      return 'unknown';
  }
}

function docComment(text, indent = '') {
  if (!text) return '';
  const clean = text.replace(/\*\//g, '* /');
  return `${indent}/** ${clean} */\n`;
}

function renderTypes(ir) {
  const lines = [
    '// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.',
    '',
    'export type JsonObject = Record<string, unknown>;',
    '',
    'export type WebhookSignatureFormat = "pvm" | "stripe" | "standard_webhooks" | "github" | "bearer";',
    '',
    'export interface ClientOptions {',
    '  /** Workspace API key (`pvm_...`) or OAuth 2.1 access token. Optional for public endpoints like `workspace.getHealth()`. */',
    '  apiKey?: string;',
    `  /** API base URL. Defaults to \`${ir.baseUrl}\`. */`,
    '  baseUrl?: string;',
    '  /** Request timeout in milliseconds. Defaults to 30000 (30s). */',
    '  timeoutMs?: number;',
    '  /** Custom fetch implementation (defaults to global `fetch`). */',
    '  fetch?: typeof globalThis.fetch;',
    '  /** Additional HTTP headers sent on every API request. */',
    '  headers?: Record<string, string>;',
    '}',
    '',
    'export interface RequestOptions {',
    '  /** Optional AbortSignal for per-request cancellation. */',
    '  signal?: AbortSignal;',
    '  /** Optional extra headers merged into this request. */',
    '  headers?: Record<string, string>;',
    '}',
    '',
    'export interface UploadFileInput {',
    '  fileName: string;',
    '  mimeType: string;',
    '  kind: "image" | "video" | "audio" | "document" | "sticker";',
    '  phoneNumberId?: string;',
    '  uploadTarget?: "auto" | "storage" | "direct";',
    '}',
    '',
  ];

  for (const model of ir.models) {
    if (model.description) lines.push(`/** ${model.description.replace(/\*\//g, '* /')} */`);
    lines.push(`export interface ${model.name} {`);
    for (const prop of model.properties) {
      if (prop.description) {
        lines.push(`  /** ${prop.description.replace(/\*\//g, '* /')} */`);
      }
      const opt = prop.required ? '' : '?';
      lines.push(`  ${JSON.stringify(prop.name).slice(1, -1) === prop.name && /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(prop.name) ? prop.name : JSON.stringify(prop.name)}${opt}: ${tsType(prop.type)};`);
    }
    lines.push('}');
    lines.push('');
  }

  return lines.join('\n');
}

function renderWebhooks() {
  return `// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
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
 * Supports all 5 signature formats: \`pvm\`, \`stripe\`, \`standard_webhooks\`, \`github\`, and \`bearer\`.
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
    const expected = \`v1,\${expectedB64}\`;

    return webhookSig
      .trim()
      .split(/\\s+/)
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
    const expected = \`Bearer \${normalizeBearerSecret(options.secret)}\`;
    return safeEqualUtf8(auth.trim(), expected);
  }

  return false;
}
`;
}

function renderOperationMethod(op) {
  const args = [];
  for (const p of op.pathParams) {
    args.push(`${p.camelName}: ${tsType(p.type)}`);
  }
  if (op.hasBody) {
    const bodyOpt = op.bodyRequired ? '' : '?';
    args.push(`body${bodyOpt}: ${tsType(op.bodyType)}`);
  }
  if (op.queryParams.length > 0) {
    const allOptional = op.queryParams.every((q) => !q.required);
    const fields = op.queryParams
      .map((q) => `${q.camelName}${q.required ? '' : '?'}: ${tsType(q.type)}`)
      .join('; ');
    args.push(`query${allOptional ? '?' : ''}: { ${fields} }`);
  }
  args.push('options?: RequestOptions');

  let pathExpr = op.path;
  for (const p of op.pathParams) {
    pathExpr = pathExpr.replace(`{${p.name}}`, `\${encodeURIComponent(String(${p.camelName}))}`);
  }
  const hasPathVars = op.pathParams.length > 0;
  const pathLit = hasPathVars ? `\`${pathExpr}\`` : `'${pathExpr}'`;

  const queryLines = [];
  if (op.queryParams.length > 0) {
    queryLines.push('      query: query ? {');
    for (const q of op.queryParams) {
      queryLines.push(`        ${JSON.stringify(q.name)}: query.${q.camelName},`);
    }
    queryLines.push('      } : undefined,');
  }

  const retType = tsType(op.responseType);
  const reqCall = op.isBinaryResponse ? 'this.transport.requestBinary' : `this.transport.request<${retType}>`;

  return [
    docComment(op.summary, '  ').trimEnd(),
    `  async ${op.methodCamel}(${args.join(', ')}): Promise<${retType}> {`,
    `    return ${reqCall}({`,
    `      method: '${op.httpMethod}',`,
    `      path: ${pathLit},`,
    ...(op.hasBody ? ['      body,'] : []),
    ...queryLines,
    '      options,',
    '    });',
    '  }',
  ]
    .filter(Boolean)
    .join('\n');
}

function renderExtraResourceMethods(tag) {
  if (tag === 'Messages') {
    return `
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
  }`;
  }

  if (tag === 'Media') {
    return `
  /**
   * High-level 3-step media upload: computes SHA-256, calls \`prepareUpload\`, uploads bytes
   * to the signed URL, and calls \`finalizeUpload\` returning a ready-to-send \`file_id\`.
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
  }`;
  }

  if (tag === 'Webhooks') {
    return `
  /** Verify an incoming webhook request signature in constant time. */
  verifySignature(options: VerifyWebhookOptions): boolean {
    return verifyWebhookSignature(options);
  }`;
  }

  return '';
}

function renderClient(ir) {
  const modelNames = ir.models.map((m) => m.name).join(',\n  ');

  const resourceClasses = ir.resources
    .map((res) => {
      const methods = res.operations.map(renderOperationMethod).join('\n\n');
      const extras = renderExtraResourceMethods(res.tag);
      return `export class ${res.pascalName}Resource {
  constructor(private readonly transport: HttpTransport) {}

${methods}${extras}
}`;
    })
    .join('\n\n');

  const resourceFields = ir.resources
    .map((res) => `  public readonly ${res.propName}: ${res.pascalName}Resource;`)
    .join('\n');

  const resourceInits = ir.resources
    .map((res) => `    this.${res.propName} = new ${res.pascalName}Resource(this.transport);`)
    .join('\n');

  return `// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
import type {
  ClientOptions,
  RequestOptions,
  UploadFileInput,
  ${modelNames},
} from './types.js';
import { verifyWebhookSignature, type VerifyWebhookOptions } from './webhooks.js';

export const DEFAULT_BASE_URL = ${JSON.stringify(ir.baseUrl)};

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
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\\/+$/, '');
    this.timeoutMs = options.timeoutMs ?? 30_000;
    this.fetchImpl = options.fetch ?? globalThis.fetch;
    this.defaultHeaders = { ...(options.headers ?? {}) };
  }

  private buildUrl(path: string, query?: Record<string, string | number | boolean | undefined>): string {
    const url = new URL(\`\${this.baseUrl}\${path}\`);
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
    const timer = setTimeout(() => controller.abort(new Error(\`Request timed out after \${this.timeoutMs}ms\`)), this.timeoutMs);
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
      'User-Agent': 'pahventure-messaging-ts/${ir.version}',
      ...this.defaultHeaders,
      ...(extra ?? {}),
    };
    if (this.apiKey && !Object.keys(headers).some((k) => k.toLowerCase() === 'authorization')) {
      headers.Authorization = \`Bearer \${this.apiKey}\`;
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
      \`HTTP \${res.status}\${res.statusText ? \` \${res.statusText}\` : ''}\`;
    const code = (typeof errObj.error === 'string' && errObj.error) || defaultCode || \`http_\${res.status}\`;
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

${resourceClasses}

export class PahVentureMessagingClient {
  private readonly transport: HttpTransport;
${resourceFields}

  constructor(options: ClientOptions = {}) {
    this.transport = new HttpTransport(options);
${resourceInits}
  }
}
`;
}

function renderIndex() {
  return `// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
export * from './types.js';
export * from './webhooks.js';
export * from './client.js';
`;
}

function renderPackageJson(ir) {
  return JSON.stringify(
    {
      name: '@pahventure/messaging',
      version: ir.version,
      description: 'Official TypeScript/JavaScript SDK for Pah Venture Messaging (WhatsApp Business API)',
      type: 'module',
      license: 'MIT',
      homepage: 'https://messaging.pahventure.com/en/developers/',
      repository: {
        type: 'git',
        url: 'https://github.com/PahVenture/messaging-sdks.git',
        directory: 'typescript',
      },
      main: './dist/index.js',
      types: './dist/index.d.ts',
      exports: {
        '.': {
          types: './dist/index.d.ts',
          import: './dist/index.js',
        },
      },
      files: ['dist', 'src', 'README.md'],
      engines: {
        node: '>=18.0.0',
      },
      scripts: {
        build: 'tsc -p tsconfig.json',
        test: 'node --test test/*.test.mjs',
      },
      devDependencies: {
        '@types/node': '^22.0.0',
        typescript: '^5.8.0',
      },
    },
    null,
    2,
  ) + '\n';
}

function renderTsConfig() {
  return JSON.stringify(
    {
      compilerOptions: {
        target: 'ES2022',
        module: 'NodeNext',
        moduleResolution: 'NodeNext',
        declaration: true,
        outDir: './dist',
        rootDir: './src',
        strict: true,
        esModuleInterop: true,
        skipLibCheck: true,
      },
      include: ['src/**/*'],
    },
    null,
    2,
  ) + '\n';
}

function renderTest() {
  return `import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createHash, createHmac } from 'node:crypto';
import { PahVentureMessagingClient, PahVentureApiError, verifyWebhookSignature } from '../dist/index.js';

function startMockServer(handler) {
  return new Promise((resolve) => {
    const server = http.createServer(handler);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: \`http://127.0.0.1:\${addr.port}\` });
    });
  });
}

test('sends authenticated text message and parses typed response', async () => {
  let receivedAuth = '';
  let receivedPath = '';
  let receivedBody = null;

  const { server, baseUrl } = await startMockServer((req, res) => {
    receivedAuth = req.headers.authorization || '';
    receivedPath = req.url || '';
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      receivedBody = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message_id: 'msg_123', wamid: 'wamid.abc', conversation_id: 'conv_1', cursor_seq: 42 }));
    });
  });

  try {
    const client = new PahVentureMessagingClient({ apiKey: 'pvm_test_key', baseUrl });
    const resp = await client.messages.sendText('1234567890', '573001234567', 'Hello from TS SDK!');
    assert.equal(receivedAuth, 'Bearer pvm_test_key');
    assert.equal(receivedPath, '/v1/lines/1234567890/messages');
    assert.equal(receivedBody.type, 'text');
    assert.equal(receivedBody.text.body, 'Hello from TS SDK!');
    assert.equal(resp.wamid, 'wamid.abc');
    assert.equal(resp.cursor_seq, 42);
  } finally {
    server.close();
  }
});

test('3-step media.uploadFile prepares, uploads bytes, and finalizes', async () => {
  let uploadedBytes = Buffer.alloc(0);
  let preparedSha256 = '';
  const { server, baseUrl } = await startMockServer((req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const body = Buffer.concat(chunks);
      if (req.method === 'POST' && req.url === '/v1/media/uploads/prepare') {
        preparedSha256 = JSON.parse(body.toString('utf8')).sha256;
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          upload_id: 'upl_01',
          method: 'PUT',
          upload_url: \`\${baseUrl}/storage/upl_01\`,
          headers: { 'Content-Type': 'image/webp' },
        }));
        return;
      }
      if (req.method === 'PUT' && req.url === '/storage/upl_01') {
        uploadedBytes = body;
        res.writeHead(200);
        res.end();
        return;
      }
      if (req.method === 'POST' && req.url === '/v1/media/uploads/upl_01/finalize') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          ok: true,
          file_id: 'fil_01',
          upload_id: 'upl_01',
          byte_len: uploadedBytes.length,
          mime_type: 'image/webp',
        }));
        return;
      }
      res.writeHead(404);
      res.end();
    });
  });

  try {
    const client = new PahVentureMessagingClient({ apiKey: 'pvm_test', baseUrl });
    const bytes = new Uint8Array([82, 73, 70, 70, 1, 2, 3, 4]);
    const res = await client.media.uploadFile(bytes, {
      fileName: 'sticker.webp',
      mimeType: 'image/webp',
      kind: 'sticker',
    });
    assert.equal(res.file_id, 'fil_01');
    assert.equal(uploadedBytes.length, 8);
    assert.equal(preparedSha256, createHash('sha256').update(bytes).digest('hex'));
  } finally {
    server.close();
  }
});

test('throws PahVentureApiError on non-2xx responses', async () => {
  const { server, baseUrl } = await startMockServer((_req, res) => {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'unauthorized', message: 'Invalid API key', request_id: 'req_99' }));
  });
  try {
    const client = new PahVentureMessagingClient({ apiKey: 'bad', baseUrl });
    await assert.rejects(
      () => client.lines.list(),
      (err) => err instanceof PahVentureApiError && err.status === 401 && err.code === 'unauthorized' && err.requestId === 'req_99',
    );
  } finally {
    server.close();
  }
});

test('requestBinary parses JSON error payload', async () => {
  const { server, baseUrl } = await startMockServer((_req, res) => {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'not_found', message: 'File missing', request_id: 'req_bin_ts' }));
  });
  try {
    const client = new PahVentureMessagingClient({ apiKey: 'pvm_test', baseUrl });
    await assert.rejects(
      () => client.media.download('fil_missing'),
      (err) => err instanceof PahVentureApiError && err.status === 404 && err.code === 'not_found' && err.message === 'File missing' && err.requestId === 'req_bin_ts',
    );
  } finally {
    server.close();
  }
});

test('verifies all 5 webhook signature formats', () => {
  const payload = JSON.stringify({ event: 'message.inbound', data: { text: 'hola' } });
  const now = 1770000000;
  const rawTestKey = Buffer.from('pvm-unit-test-signing-key', 'utf8');
  const secret = 'whsec_' + rawTestKey.toString('base64');

  // 1. pvm
  const pvmHex = createHmac('sha256', secret).update(\`\${now}.\${payload}\`).digest('hex');
  assert.equal(
    verifyWebhookSignature({
      payload,
      headers: { 'X-PVM-Signature-256': \`t=\${now},v1=\${pvmHex}\` },
      secret,
      format: 'pvm',
      nowSeconds: now + 10,
    }),
    true,
  );
  // Expired timestamp rejected
  assert.equal(
    verifyWebhookSignature({
      payload,
      headers: { 'X-PVM-Signature-256': \`t=\${now},v1=\${pvmHex}\` },
      secret,
      format: 'pvm',
      nowSeconds: now + 600,
    }),
    false,
  );

  // 2. stripe
  assert.equal(
    verifyWebhookSignature({
      payload,
      headers: { 'Stripe-Signature': \`t=\${now},v1=\${pvmHex}\` },
      secret,
      format: 'stripe',
      nowSeconds: now,
    }),
    true,
  );

  // 3. standard_webhooks
  const stdKey = Buffer.from(secret.slice(6), 'base64');
  const stdB64 = createHmac('sha256', stdKey).update(\`dlv_1.\${now}.\${payload}\`).digest('base64');
  assert.equal(
    verifyWebhookSignature({
      payload,
      headers: {
        'webhook-id': 'dlv_1',
        'webhook-timestamp': String(now),
        'webhook-signature': \`v1,\${stdB64}\`,
      },
      secret,
      format: 'standard_webhooks',
      nowSeconds: now,
    }),
    true,
  );

  // 3b. standard_webhooks URL-safe unpadded, standard unpadded, and invalid UTF-8 fallback
  const urlSafeKey = Buffer.from([0xfb, 0xff, 0xbf, 0xfe, 0x3e, 0x7f, 0x01, 0x02, 0x03, 0x04]);
  const urlSafeSecret = 'whsec' + '_' + urlSafeKey.toString('base64url');
  const stdNoPadSecret = 'whsec' + '_' + urlSafeKey.toString('base64').replace(/=+$/, '');
  const urlB64 = createHmac('sha256', urlSafeKey).update(\`dlv_2.\${now}.\${payload}\`).digest('base64');
  const urlHeaders = { 'webhook-id': 'dlv_2', 'webhook-timestamp': String(now), 'webhook-signature': \`v1,\${urlB64}\` };
  assert.equal(verifyWebhookSignature({ payload, headers: urlHeaders, secret: urlSafeSecret, format: 'standard_webhooks', nowSeconds: now }), true);
  assert.equal(verifyWebhookSignature({ payload, headers: urlHeaders, secret: stdNoPadSecret, format: 'standard_webhooks', nowSeconds: now }), true);

  const invalidSecret = 'whsec' + '_' + 'not!valid-base64';
  const rawB64 = createHmac('sha256', Buffer.from(invalidSecret, 'utf8')).update(\`dlv_3.\${now}.\${payload}\`).digest('base64');
  assert.equal(
    verifyWebhookSignature({
      payload,
      headers: { 'webhook-id': 'dlv_3', 'webhook-timestamp': String(now), 'webhook-signature': \`v1,\${rawB64}\` },
      secret: invalidSecret,
      format: 'standard_webhooks',
      nowSeconds: now,
    }),
    true,
  );
  // Stripped-char base64 decoding must NOT pass for invalid secret
  const strippedKey = Buffer.from('not!valid-base64', 'base64');
  const strippedB64 = createHmac('sha256', strippedKey).update(\`dlv_3.\${now}.\${payload}\`).digest('base64');
  assert.equal(
    verifyWebhookSignature({
      payload,
      headers: { 'webhook-id': 'dlv_3', 'webhook-timestamp': String(now), 'webhook-signature': \`v1,\${strippedB64}\` },
      secret: invalidSecret,
      format: 'standard_webhooks',
      nowSeconds: now,
    }),
    false,
  );

  // 4. github
  const ghHex = createHmac('sha256', secret).update(payload).digest('hex');
  assert.equal(
    verifyWebhookSignature({
      payload,
      headers: { 'X-Hub-Signature-256': \`sha256=\${ghHex}\` },
      secret,
      format: 'github',
    }),
    true,
  );

  // 5. bearer
  assert.equal(
    verifyWebhookSignature({
      payload,
      headers: { Authorization: 'Bearer my_webhook_token_123' },
      secret: 'my_webhook_token_123',
      format: 'bearer',
    }),
    true,
  );
});
`;
}

function renderReadme(ir) {
  return `# Pah Venture Messaging — TypeScript / JavaScript SDK

Official, zero-dependency TypeScript/JavaScript client generated from the [Pah Venture Messaging OpenAPI 3.1 specification](${ir.baseUrl}/v1/openapi.json).

- **Zero runtime dependencies** — native \`fetch\` (Node 18+, Bun, Deno) + \`node:crypto\`
- **Full TypeScript definitions** for all REST resources and webhook payloads
- **Built-in 3-step media uploader** (\`client.media.uploadFile\`) with SHA-256 verification
- **Constant-time webhook signature verification** for all 5 formats (\`pvm\`, \`stripe\`, \`standard_webhooks\`, \`github\`, \`bearer\`)

## Installation

\`\`\`bash
git clone https://github.com/PahVenture/messaging-sdks.git
cd messaging-sdks/typescript
npm install && npm run build
\`\`\`

Or add it directly in a workspace / monorepo from \`typescript/\`.

## Quickstart

\`\`\`ts
import { PahVentureMessagingClient, verifyWebhookSignature } from '@pahventure/messaging';

const client = new PahVentureMessagingClient({
  apiKey: process.env.PVM_API_KEY!, // pvm_...
});

// 1. List connected WhatsApp Business lines
const { lines } = await client.lines.list();
const phoneNumberId = lines![0].phone_number_id!;

// 2. Send a text message
const sent = await client.messages.sendText(phoneNumberId, '573001234567', 'Hello from Pah Venture Messaging!');
console.log('Sent WAMID:', sent.wamid);

// 3. Upload and send a WebP sticker or media file
import { readFileSync } from 'node:fs';
const uploaded = await client.media.uploadFile(readFileSync('./welcome.webp'), {
  fileName: 'welcome.webp',
  mimeType: 'image/webp',
  kind: 'sticker',
  phoneNumberId,
});
await client.messages.sendSticker(phoneNumberId, '573001234567', { file_id: uploaded.file_id });

// 4. Verify incoming webhook signatures
const isValid = verifyWebhookSignature({
  payload: rawBody,
  headers: req.headers,
  secret: process.env.PVM_WEBHOOK_SECRET!,
  format: 'pvm',
});
\`\`\`

## Resources Included

${ir.resources.map((r) => `- \`client.${r.propName}\` — ${r.operations.map((o) => `\`${o.methodCamel}()\``).join(', ')}`).join('\n')}

## Documentation

Full Developer Docs: ${ir.baseUrl}/en/developers/
`;
}

export function generateTypeScriptSdk(ir, outDir) {
  const dir = join(outDir, 'typescript');
  writeText(dir, 'package.json', renderPackageJson(ir));
  writeText(dir, 'tsconfig.json', renderTsConfig());
  writeText(dir, 'src/types.ts', renderTypes(ir));
  writeText(dir, 'src/webhooks.ts', renderWebhooks());
  writeText(dir, 'src/client.ts', renderClient(ir));
  writeText(dir, 'src/index.ts', renderIndex());
  writeText(dir, 'test/client.test.mjs', renderTest());
  writeText(dir, 'README.md', renderReadme(ir));
  return { language: 'typescript', dir };
}
