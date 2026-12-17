<?php
// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

declare(strict_types=1);

namespace PahVenture\Messaging;

use PahVenture\Messaging\Resources\LinesResource;
use PahVenture\Messaging\Resources\MessagesResource;
use PahVenture\Messaging\Resources\ConversationsResource;
use PahVenture\Messaging\Resources\ContactsResource;
use PahVenture\Messaging\Resources\MediaResource;
use PahVenture\Messaging\Resources\TemplatesResource;
use PahVenture\Messaging\Resources\DraftsResource;
use PahVenture\Messaging\Resources\WebhooksResource;
use PahVenture\Messaging\Resources\OnboardingResource;
use PahVenture\Messaging\Resources\SupportResource;
use PahVenture\Messaging\Resources\WorkspaceResource;

final class PahVentureClient
{
    public const DEFAULT_BASE_URL = "https://messaging.pahventure.com";

    private readonly string $baseUrl;
    /** @var callable|null */
    private $httpHandler;

    public readonly LinesResource $lines;
    public readonly MessagesResource $messages;
    public readonly ConversationsResource $conversations;
    public readonly ContactsResource $contacts;
    public readonly MediaResource $media;
    public readonly TemplatesResource $templates;
    public readonly DraftsResource $drafts;
    public readonly WebhooksResource $webhooks;
    public readonly OnboardingResource $onboarding;
    public readonly SupportResource $support;
    public readonly WorkspaceResource $workspace;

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
        $this->lines = new LinesResource($this);
        $this->messages = new MessagesResource($this);
        $this->conversations = new ConversationsResource($this);
        $this->contacts = new ContactsResource($this);
        $this->media = new MediaResource($this);
        $this->templates = new TemplatesResource($this);
        $this->drafts = new DraftsResource($this);
        $this->webhooks = new WebhooksResource($this);
        $this->onboarding = new OnboardingResource($this);
        $this->support = new SupportResource($this);
        $this->workspace = new WorkspaceResource($this);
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
                'User-Agent' => 'pahventure-messaging-php/0.1.0',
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
