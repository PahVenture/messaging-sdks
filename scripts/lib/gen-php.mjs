import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';

function writeText(root, relPath, content) {
  const full = join(root, relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content, 'utf8');
}

function phpParamType(t) {
  if (!t) return 'mixed';
  switch (t.kind) {
    case 'string':
      return 'string';
    case 'integer':
      return 'int';
    case 'number':
      return 'float';
    case 'boolean':
      return 'bool';
    case 'array':
    case 'map':
    case 'ref':
      return 'array';
    case 'binary':
      return 'string';
    default:
      return 'mixed';
  }
}

function renderComposerJson(ir) {
  return JSON.stringify(
    {
      name: 'pahventure/messaging',
      description: 'Official zero-dependency PHP 8.1+ SDK for Pah Venture Messaging (WhatsApp Business API)',
      type: 'library',
      license: 'MIT',
      homepage: 'https://messaging.pahventure.com/en/developers/',
      require: {
        php: '>=8.1',
        'ext-curl': '*',
        'ext-json': '*',
      },
      'require-dev': {
        'phpunit/phpunit': '^10.5',
      },
      autoload: {
        'psr-4': {
          'PahVenture\\Messaging\\': 'src/',
        },
      },
      'autoload-dev': {
        'psr-4': {
          'PahVenture\\Messaging\\Tests\\': 'tests/',
        },
      },
      scripts: {
        test: 'phpunit tests',
      },
      extra: {
        'openapi-version': ir.version,
      },
    },
    null,
    2,
  ) + '\n';
}

function renderApiException() {
  return `<?php
// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

declare(strict_types=1);

namespace PahVenture\\Messaging;

final class ApiException extends \\RuntimeException
{
    public function __construct(
        string $message,
        public readonly int $status,
        public readonly string $errorCode = 'api_error',
        public readonly ?string $requestId = null,
        public readonly mixed $details = null,
    ) {
        parent::__construct($message, $status);
    }
}
`;
}

function renderWebhookVerifier() {
  return `<?php
// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

declare(strict_types=1);

namespace PahVenture\\Messaging;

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
            foreach (preg_split('/\\s+/', trim($whSig)) ?: [] as $cand) {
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
`;
}

function renderPhpOp(op) {
  const args = [];
  for (const p of op.pathParams) {
    args.push(`${phpParamType(p.type)} $${p.camelName}`);
  }
  if (op.hasBody) {
    args.push(op.bodyRequired ? 'array $body' : '?array $body = null');
  }
  for (const q of op.queryParams) {
    const pt = phpParamType(q.type);
    args.push(q.required ? `${pt} $${q.camelName}` : `?${pt} $${q.camelName} = null`);
  }

  let pathExpr = `'${op.path}'`;
  if (op.pathParams.length > 0) {
    const parts = op.path.split(/(\{[^}]+\})/).filter(Boolean);
    pathExpr = parts
      .map((seg) => {
        const m = seg.match(/^\{(.+)\}$/);
        if (!m) return `'${seg}'`;
        const param = op.pathParams.find((p) => p.name === m[1]);
        return `rawurlencode((string) $${param.camelName})`;
      })
      .join(' . ');
  }

  const queryLines = [];
  if (op.queryParams.length > 0) {
    queryLines.push('        $query = [];');
    for (const q of op.queryParams) {
      queryLines.push(`        if ($${q.camelName} !== null) { $query['${q.name}'] = $${q.camelName}; }`);
    }
  }
  const qArg = op.queryParams.length > 0 ? '$query' : '[]';
  const bodyArg = op.hasBody ? '$body' : 'null';

  const doc = op.summary ? `    /** ${op.summary.replace(/\*\//g, '* /')} */\n` : '';
  if (op.isBinaryResponse) {
    return `${doc}    public function ${op.methodCamel}(${args.join(', ')}): string
    {
${queryLines.join('\n')}${queryLines.length ? '\n' : ''}        return $this->client->requestBinary('${op.httpMethod}', ${pathExpr}, ${qArg});
    }`;
  }

  return `${doc}    public function ${op.methodCamel}(${args.join(', ')}): array
    {
${queryLines.join('\n')}${queryLines.length ? '\n' : ''}        return $this->client->request('${op.httpMethod}', ${pathExpr}, ${bodyArg}, ${qArg});
    }`;
}

function renderPhpExtras(tag) {
  if (tag === 'Messages') {
    return `
    /** Convenience helper: send a WhatsApp text message. */
    public function sendText(string $phoneNumberId, string $to, string $body, ?bool $previewUrl = null): array
    {
        $text = ['body' => $body];
        if ($previewUrl !== null) {
            $text['preview_url'] = $previewUrl;
        }
        return $this->send($phoneNumberId, ['to' => $to, 'type' => 'text', 'text' => $text]);
    }

    /** Convenience helper: send an approved WhatsApp template message. */
    public function sendTemplate(string $phoneNumberId, string $to, array $template): array
    {
        return $this->send($phoneNumberId, ['to' => $to, 'type' => 'template', 'template' => $template]);
    }

    /** Convenience helper: send a 512x512 WebP sticker. */
    public function sendSticker(string $phoneNumberId, string $to, array $attachment): array
    {
        return $this->send($phoneNumberId, ['to' => $to, 'type' => 'sticker', 'sticker' => $attachment]);
    }`;
  }
  if (tag === 'Media') {
    return `
    /** High-level 3-step media upload: prepare -> PUT bytes -> finalize with SHA-256 verification. */
    public function uploadFile(
        string $bytes,
        string $fileName,
        string $mimeType,
        string $kind,
        ?string $phoneNumberId = null,
        string $uploadTarget = 'auto',
    ): array {
        $req = [
            'file_name' => $fileName,
            'mime_type' => $mimeType,
            'size' => strlen($bytes),
            'kind' => $kind,
            'sha256' => hash('sha256', $bytes),
            'upload_target' => $uploadTarget,
        ];
        if ($phoneNumberId !== null) {
            $req['phone_number_id'] = $phoneNumberId;
        }
        $prepared = $this->prepareUpload($req);
        $uploadUrl = (string) ($prepared['upload_url'] ?? '');
        $uploadId = (string) ($prepared['upload_id'] ?? '');
        if ($uploadUrl === '' || $uploadId === '') {
            throw new ApiException('Missing upload_url or upload_id', 500, 'invalid_upload_session');
        }
        $headers = is_array($prepared['headers'] ?? null) ? $prepared['headers'] : [];
        $hasCt = false;
        foreach (array_keys($headers) as $k) {
            if (strtolower((string) $k) === 'content-type') {
                $hasCt = true;
            }
        }
        if (!$hasCt) {
            $headers['Content-Type'] = $mimeType;
        }
        $method = (string) ($prepared['method'] ?? 'PUT');
        $this->client->uploadRaw($uploadUrl, $method, $bytes, $headers);
        return $this->finalizeUpload($uploadId);
    }`;
  }
  if (tag === 'Webhooks') {
    return `
    /** Verify an incoming webhook request signature in constant time. */
    public function verifySignature(
        string $payload,
        array $headers,
        string $secret,
        string $format = 'pvm',
        ?string $signatureHeader = null,
        int $toleranceSeconds = 300,
        ?int $nowSeconds = null,
    ): bool {
        return WebhookVerifier::verify($payload, $headers, $secret, $format, $signatureHeader, $toleranceSeconds, $nowSeconds);
    }`;
  }
  return '';
}

function renderResourceFile(res) {
  const ops = res.operations.map(renderPhpOp).join('\n\n');
  const extras = renderPhpExtras(res.tag);
  return `<?php
// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

declare(strict_types=1);

namespace PahVenture\\Messaging\\Resources;

use PahVenture\\Messaging\\ApiException;
use PahVenture\\Messaging\\PahVentureClient;
use PahVenture\\Messaging\\WebhookVerifier;

final class ${res.pascalName}Resource
{
    public function __construct(private readonly PahVentureClient $client) {}

${ops}${extras}
}
`;
}

function renderClient(ir) {
  const uses = ir.resources.map((r) => `use PahVenture\\Messaging\\Resources\\${r.pascalName}Resource;`).join('\n');
  const props = ir.resources.map((r) => `    public readonly ${r.pascalName}Resource $${r.propName};`).join('\n');
  const inits = ir.resources.map((r) => `        $this->${r.propName} = new ${r.pascalName}Resource($this);`).join('\n');

  return `<?php
// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

declare(strict_types=1);

namespace PahVenture\\Messaging;

${uses}

final class PahVentureClient
{
    public const DEFAULT_BASE_URL = ${JSON.stringify(ir.baseUrl)};

    private readonly string $baseUrl;
    /** @var callable|null */
    private $httpHandler;

${props}

    /**
     * @param array<string, string> $defaultHeaders
     * @param callable|null $httpHandler Optional test transport: fn(string $method, string $url, array $headers, ?string $body): array{status:int, body:string, headers?:array<string,string>}
     */
    public function __construct(
        private readonly ?string $apiKey = null,
        string $baseUrl = self::DEFAULT_BASE_URL,
        private readonly int $timeoutSeconds = 30,
        private readonly array $defaultHeaders = [],
        ?callable $httpHandler = null,
    ) {
        $this->baseUrl = rtrim($baseUrl, '/');
        $this->httpHandler = $httpHandler;
${inits}
    }

    /**
     * @param array<string, mixed>|null $body
     * @param array<string, mixed> $query
     * @return array<string, mixed>
     */
    public function request(string $method, string $path, ?array $body = null, array $query = []): array
    {
        $url = $this->buildUrl($path, $query);
        $headers = $this->buildHeaders($body !== null, false);
        $rawBody = $body !== null ? json_encode($body === [] ? (object) [] : $body, JSON_THROW_ON_ERROR) : null;
        $resp = $this->sendRaw($method, $url, $headers, $rawBody);
        if ($resp['status'] < 200 || $resp['status'] >= 300) {
            throw $this->buildApiException($resp['status'], $resp['body'], $resp['headers'] ?? []);
        }
        if ($resp['body'] === '') {
            return [];
        }
        $decoded = json_decode($resp['body'], true);
        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new ApiException(
                'Failed to parse JSON response: ' . json_last_error_msg(),
                $resp['status'],
                'parse_error',
                $resp['headers']['x-request-id'] ?? null,
                $resp['body'],
            );
        }
        return is_array($decoded) ? $decoded : ['value' => $decoded];
    }

    /** @param array<string, mixed> $query */
    public function requestBinary(string $method, string $path, array $query = []): string
    {
        $url = $this->buildUrl($path, $query);
        $headers = $this->buildHeaders(false, true);
        $resp = $this->sendRaw($method, $url, $headers, null);
        if ($resp['status'] < 200 || $resp['status'] >= 300) {
            throw $this->buildApiException($resp['status'], $resp['body'], $resp['headers'] ?? []);
        }
        return $resp['body'];
    }

    /** @param array<string, string> $headers */
    public function uploadRaw(string $url, string $method, string $bytes, array $headers): void
    {
        $resp = $this->sendRaw($method, $url, $headers, $bytes);
        if ($resp['status'] < 200 || $resp['status'] >= 300) {
            throw new ApiException(
                'Media upload failed (HTTP ' . $resp['status'] . ')',
                $resp['status'],
                'media_upload_failed',
                null,
                $resp['body'],
            );
        }
    }

    /** @param array<string, mixed> $query */
    private function buildUrl(string $path, array $query): string
    {
        $url = $this->baseUrl . $path;
        if ($query !== []) {
            $url .= '?' . http_build_query($query);
        }
        return $url;
    }

    /** @return array<string, string> */
    private function buildHeaders(bool $hasJsonBody, bool $binary): array
    {
        $headers = array_merge(
            [
                'Accept' => $binary ? '*/*' : 'application/json',
                'User-Agent' => 'pahventure-messaging-php/${ir.version}',
            ],
            $this->defaultHeaders,
        );
        if ($this->apiKey !== null && $this->apiKey !== '') {
            foreach (array_keys($headers) as $k) {
                if (strtolower((string) $k) === 'authorization') {
                    unset($headers[$k]);
                }
            }
            $headers['Authorization'] = 'Bearer ' . $this->apiKey;
        }
        if ($hasJsonBody) {
            $headers['Content-Type'] = 'application/json';
        }
        return $headers;
    }

    /**
     * @param array<string, string> $headers
     * @return array{status:int, body:string, headers:array<string,string>}
     */
    private function sendRaw(string $method, string $url, array $headers, ?string $body): array
    {
        if ($this->httpHandler !== null) {
            /** @var array{status:int, body:string, headers?:array<string,string>} $res */
            $res = ($this->httpHandler)($method, $url, $headers, $body);
            return [
                'status' => (int) $res['status'],
                'body' => (string) $res['body'],
                'headers' => $res['headers'] ?? [],
            ];
        }

        $ch = curl_init($url);
        if ($ch === false) {
            throw new ApiException('Failed to initialize cURL', 0, 'network_error');
        }
        $headerLines = [];
        foreach ($headers as $k => $v) {
            $headerLines[] = $k . ': ' . $v;
        }
        $respHeaders = [];
        curl_setopt_array($ch, [
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => $this->timeoutSeconds,
            CURLOPT_HTTPHEADER => $headerLines,
            CURLOPT_HEADERFUNCTION => static function ($curl, string $line) use (&$respHeaders): int {
                $parts = explode(':', $line, 2);
                if (count($parts) === 2) {
                    $respHeaders[strtolower(trim($parts[0]))] = trim($parts[1]);
                }
                return strlen($line);
            },
        ]);
        if ($body !== null) {
            curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
        }
        $respBody = curl_exec($ch);
        if ($respBody === false) {
            $err = curl_error($ch);
            curl_close($ch);
            throw new ApiException('Network error: ' . $err, 0, 'network_error');
        }
        $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        return ['status' => $status, 'body' => (string) $respBody, 'headers' => $respHeaders];
    }

    /** @param array<string, string> $headers */
    private function buildApiException(int $status, string $rawBody, array $headers): ApiException
    {
        $parsed = json_decode($rawBody, true);
        $message = $rawBody !== '' ? $rawBody : ('HTTP ' . $status);
        $code = 'http_' . $status;
        $requestId = $headers['x-request-id'] ?? null;
        if (is_array($parsed)) {
            $message = (string) ($parsed['message'] ?? $parsed['error'] ?? $message);
            $code = (string) ($parsed['error'] ?? $code);
            if (isset($parsed['request_id'])) {
                $requestId = (string) $parsed['request_id'];
            }
        }
        return new ApiException($message, $status, $code, $requestId, $parsed ?? $rawBody);
    }
}
`;
}

function renderTest() {
  return `<?php

declare(strict_types=1);

namespace PahVenture\\Messaging\\Tests;

use PahVenture\\Messaging\\ApiException;
use PahVenture\\Messaging\\PahVentureClient;
use PahVenture\\Messaging\\WebhookVerifier;
use PHPUnit\\Framework\\TestCase;

final class ClientTest extends TestCase
{
    public function testSendTextSendsBearerHeaderAndBody(): void
    {
        $captured = [];
        $client = new PahVentureClient(
            apiKey: 'pvm_php_key',
            baseUrl: 'https://example.test',
            httpHandler: static function (string $method, string $url, array $headers, ?string $body) use (&$captured): array {
                $captured = compact('method', 'url', 'headers', 'body');
                return [
                    'status' => 200,
                    'body' => json_encode(['message_id' => 'msg_php', 'wamid' => 'wamid.php1', 'cursor_seq' => 5], JSON_THROW_ON_ERROR),
                ];
            },
        );

        $resp = $client->messages->sendText('12345', '573001234567', 'Hola PHP');
        $this->assertSame('POST', $captured['method']);
        $this->assertSame('https://example.test/v1/lines/12345/messages', $captured['url']);
        $this->assertSame('Bearer pvm_php_key', $captured['headers']['Authorization']);
        $this->assertSame('wamid.php1', $resp['wamid']);
    }

    public function testUploadFileExecutesThreeStepFlow(): void
    {
        $uploaded = '';
        $client = new PahVentureClient(
            apiKey: 'pvm_php_key',
            baseUrl: 'https://example.test',
            httpHandler: static function (string $method, string $url, array $headers, ?string $body) use (&$uploaded): array {
                if ($method === 'POST' && str_ends_with($url, '/v1/media/uploads/prepare')) {
                    return [
                        'status' => 201,
                        'body' => json_encode([
                            'upload_id' => 'upl_php1',
                            'method' => 'PUT',
                            'upload_url' => 'https://storage.example.test/upl_php1',
                            'headers' => ['Content-Type' => 'image/webp'],
                        ], JSON_THROW_ON_ERROR),
                    ];
                }
                if ($method === 'PUT' && $url === 'https://storage.example.test/upl_php1') {
                    $uploaded = (string) $body;
                    return ['status' => 200, 'body' => ''];
                }
                if ($method === 'POST' && str_ends_with($url, '/v1/media/uploads/upl_php1/finalize')) {
                    return [
                        'status' => 200,
                        'body' => json_encode(['ok' => true, 'file_id' => 'fil_php1'], JSON_THROW_ON_ERROR),
                    ];
                }
                return ['status' => 404, 'body' => ''];
            },
        );

        $res = $client->media->uploadFile('RIFFwebp', 'sticker.webp', 'image/webp', 'sticker');
        $this->assertSame('fil_php1', $res['file_id']);
        $this->assertSame('RIFFwebp', $uploaded);
    }

    public function testThrowsApiExceptionOnError(): void
    {
        $client = new PahVentureClient(
            apiKey: 'bad',
            baseUrl: 'https://example.test',
            httpHandler: static fn (): array => [
                'status' => 401,
                'body' => '{"error":"unauthorized","message":"Invalid key","request_id":"req_p1"}',
            ],
        );

        $this->expectException(ApiException::class);
        $client->lines->list();
    }

    public function testVerifiesAllWebhookFormats(): void
    {
        $payload = '{"event":"message.inbound"}';
        $now = 1770000000;
        $secret = 'whsec_' . base64_encode('pvm-unit-test-signing-key');

        $pvmHex = hash_hmac('sha256', $now . '.' . $payload, $secret);
        $this->assertTrue(WebhookVerifier::verify($payload, ['X-PVM-Signature-256' => "t={$now},v1={$pvmHex}"], $secret, 'pvm', null, 300, $now));
        $this->assertFalse(WebhookVerifier::verify($payload, ['X-PVM-Signature-256' => "t={$now},v1={$pvmHex}"], $secret, 'pvm', null, 300, $now + 900));
        $this->assertTrue(WebhookVerifier::verify($payload, ['Stripe-Signature' => "t={$now},v1={$pvmHex}"], $secret, 'stripe', null, 300, $now));

        $stdKey = (string) base64_decode(substr($secret, 6), true);
        $stdB64 = base64_encode(hash_hmac('sha256', "dlv_1.{$now}.{$payload}", $stdKey, true));
        $this->assertTrue(WebhookVerifier::verify(
            $payload,
            ['webhook-id' => 'dlv_1', 'webhook-timestamp' => (string) $now, 'webhook-signature' => "v1,{$stdB64}"],
            $secret,
            'standard_webhooks',
            null,
            300,
            $now,
        ));

        $urlSafeKey = (string) hex2bin('fbffbffe3e7f01020304');
        $urlSafeSecret = 'whsec' . '_' . rtrim(strtr(base64_encode($urlSafeKey), '+/', '-_'), '=');
        $stdNoPadSecret = 'whsec' . '_' . rtrim(base64_encode($urlSafeKey), '=');
        $urlB64 = base64_encode(hash_hmac('sha256', "dlv_2.{$now}.{$payload}", $urlSafeKey, true));
        $urlHeaders = ['webhook-id' => 'dlv_2', 'webhook-timestamp' => (string) $now, 'webhook-signature' => "v1,{$urlB64}"];
        $this->assertTrue(WebhookVerifier::verify($payload, $urlHeaders, $urlSafeSecret, 'standard_webhooks', null, 300, $now));
        $this->assertTrue(WebhookVerifier::verify($payload, $urlHeaders, $stdNoPadSecret, 'standard_webhooks', null, 300, $now));

        $invalidSecret = 'whsec' . '_' . 'not!valid-base64';
        $rawB64 = base64_encode(hash_hmac('sha256', "dlv_3.{$now}.{$payload}", $invalidSecret, true));
        $this->assertTrue(WebhookVerifier::verify(
            $payload,
            ['webhook-id' => 'dlv_3', 'webhook-timestamp' => (string) $now, 'webhook-signature' => "v1,{$rawB64}"],
            $invalidSecret,
            'standard_webhooks',
            null,
            300,
            $now,
        ));

        $ghHex = hash_hmac('sha256', $payload, $secret);
        $this->assertTrue(WebhookVerifier::verify($payload, ['X-Hub-Signature-256' => "sha256={$ghHex}"], $secret, 'github'));
        $this->assertTrue(WebhookVerifier::verify($payload, ['Authorization' => 'Bearer my_tok'], 'my_tok', 'bearer'));
    }

    public function testEmptyBodyEncodesAsObjectAndDedupsAuthHeader(): void
    {
        $captured = [];
        $client = new PahVentureClient(
            apiKey: 'pvm_php_key',
            baseUrl: 'https://example.test',
            defaultHeaders: ['authorization' => 'Bearer stale'],
            httpHandler: static function (string $method, string $url, array $headers, ?string $body) use (&$captured): array {
                $captured = compact('headers', 'body');
                return ['status' => 200, 'body' => '{"ok":true}'];
            },
        );

        $client->messages->markRead('12345', 'wamid.1', []);
        $this->assertSame('{}', $captured['body']);
        $authKeys = array_values(array_filter(array_keys($captured['headers']), static fn (string $k): bool => strtolower($k) === 'authorization'));
        $this->assertSame(['Authorization'], $authKeys);
        $this->assertSame('Bearer pvm_php_key', $captured['headers']['Authorization']);
    }

    public function testThrowsOnInvalidJsonResponse(): void
    {
        $client = new PahVentureClient(
            apiKey: 'pvm_php_key',
            baseUrl: 'https://example.test',
            httpHandler: static fn (): array => ['status' => 200, 'body' => '{not-json'],
        );

        try {
            $client->lines->list();
            $this->fail('Expected ApiException on malformed JSON');
        } catch (ApiException $e) {
            $this->assertSame('parse_error', $e->errorCode);
        }
    }
}
`;
}

function renderReadme(ir) {
  return `# Pah Venture Messaging — PHP SDK

Official, zero-dependency PHP 8.1+ client generated from the [Pah Venture Messaging OpenAPI 3.1 specification](${ir.baseUrl}/v1/openapi.json).

- **Zero third-party runtime dependencies** (uses native \`ext-curl\` and \`ext-json\`)
- **PSR-4 autoloading** (\`PahVenture\\\\Messaging\\\\\`), ready for Laravel, Symfony, or vanilla PHP
- **Built-in 3-step media uploader** (\`$client->media->uploadFile(...)\`) with SHA-256 verification
- **Constant-time \`WebhookVerifier::verify(...)\`** for all 5 signature formats (\`pvm\`, \`stripe\`, \`standard_webhooks\`, \`github\`, \`bearer\`)

## Installation

Add the GitHub repository in \`composer.json\` or install from the \`php/\` subdirectory:

\`\`\`bash
git clone https://github.com/PahVenture/messaging-sdks.git
cd messaging-sdks/php
composer install
\`\`\`

## Quickstart

\`\`\`php
<?php
require __DIR__ . '/vendor/autoload.php';

use PahVenture\\Messaging\\PahVentureClient;
use PahVenture\\Messaging\\WebhookVerifier;

$client = new PahVentureClient(apiKey: getenv('PVM_API_KEY') ?: '');

// 1. List connected WhatsApp Business lines
$lines = $client->lines->list()['lines'] ?? [];
$phoneNumberId = $lines[0]['phone_number_id'];

// 2. Send a text message
$sent = $client->messages->sendText($phoneNumberId, '573001234567', 'Hello from PHP!');
echo "Sent WAMID: " . $sent['wamid'] . PHP_EOL;

// 3. Verify incoming webhook signature
$valid = WebhookVerifier::verify($rawBody, getallheaders(), getenv('PVM_WEBHOOK_SECRET') ?: '', 'pvm');
\`\`\`

## Resources Included

${ir.resources.map((r) => `- \`$client->${r.propName}\` — ${r.operations.map((o) => `\`${o.methodCamel}()\``).join(', ')}`).join('\n')}

## Documentation

Full Developer Docs: ${ir.baseUrl}/en/developers/
`;
}

export function generatePhpSdk(ir, outDir) {
  const dir = join(outDir, 'php');
  writeText(dir, 'composer.json', renderComposerJson(ir));
  writeText(dir, 'src/ApiException.php', renderApiException());
  writeText(dir, 'src/WebhookVerifier.php', renderWebhookVerifier());
  for (const res of ir.resources) {
    writeText(dir, `src/Resources/${res.pascalName}Resource.php`, renderResourceFile(res));
  }
  writeText(dir, 'src/PahVentureClient.php', renderClient(ir));
  writeText(dir, 'tests/ClientTest.php', renderTest());
  writeText(dir, 'README.md', renderReadme(ir));
  return { language: 'php', dir };
}
