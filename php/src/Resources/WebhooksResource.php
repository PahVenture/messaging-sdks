<?php
// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

declare(strict_types=1);

namespace PahVenture\Messaging\Resources;

use PahVenture\Messaging\ApiException;
use PahVenture\Messaging\PahVentureClient;
use PahVenture\Messaging\WebhookVerifier;

final class WebhooksResource
{
    public function __construct(private readonly PahVentureClient $client) {}

    /** List outbound webhook endpoints (including subscribed events, line_ids, signature_format, and enabled state) */
    public function list(): array
    {
        return $this->client->request('GET', '/v1/webhooks', null, []);
    }

    /** Create signed outbound webhook endpoint with event and line filtering */
    public function create(array $body): array
    {
        return $this->client->request('POST', '/v1/webhooks', $body, []);
    }

    /** Inspect deduplicated outbound webhook delivery history */
    public function listDeliveries(?string $endpointId = null, ?int $limit = null): array
    {
        $query = [];
        if ($endpointId !== null) { $query['endpoint_id'] = $endpointId; }
        if ($limit !== null) { $query['limit'] = $limit; }
        return $this->client->request('GET', '/v1/webhooks/deliveries', null, $query);
    }

    /** List all valid outbound webhook event types, category wildcards, and curated presets */
    public function listEvents(): array
    {
        return $this->client->request('GET', '/v1/webhooks/events', null, []);
    }

    /** Update outbound webhook endpoint (events, line_ids, signature_format, URL, secret, or enabled state) */
    public function update(string $endpointId, array $body): array
    {
        return $this->client->request('PATCH', '/v1/webhooks/' . rawurlencode((string) $endpointId), $body, []);
    }

    /** Delete outbound webhook endpoint */
    public function delete(string $endpointId): array
    {
        return $this->client->request('DELETE', '/v1/webhooks/' . rawurlencode((string) $endpointId), null, []);
    }

    /** Rotate webhook signing_secret */
    public function rotateSecret(string $endpointId): array
    {
        return $this->client->request('POST', '/v1/webhooks/' . rawurlencode((string) $endpointId) . '/rotate-secret', null, []);
    }

    /** Send a signed test webhook event */
    public function test(string $endpointId): array
    {
        return $this->client->request('POST', '/v1/webhooks/' . rawurlencode((string) $endpointId) . '/test', null, []);
    }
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
    }
}
