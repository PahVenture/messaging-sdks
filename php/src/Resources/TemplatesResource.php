<?php
// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

declare(strict_types=1);

namespace PahVenture\Messaging\Resources;

use PahVenture\Messaging\ApiException;
use PahVenture\Messaging\PahVentureClient;
use PahVenture\Messaging\WebhookVerifier;

final class TemplatesResource
{
    public function __construct(private readonly PahVentureClient $client) {}

    /** Prepare a media file as a WhatsApp template header */
    public function createMediaHeaderHandle(string $phoneNumberId, string $fileId): array
    {
        return $this->client->request('POST', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/media/' . rawurlencode((string) $fileId) . '/header-handle', null, []);
    }

    /** Create a WhatsApp message template */
    public function create(string $phoneNumberId, array $body): array
    {
        return $this->client->request('POST', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/templates', $body, []);
    }

    /** Sync WhatsApp message templates */
    public function sync(string $phoneNumberId): array
    {
        return $this->client->request('POST', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/templates/sync', null, []);
    }

    /** Delete a WhatsApp message template */
    public function delete(string $phoneNumberId, string $name): array
    {
        return $this->client->request('DELETE', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/templates/' . rawurlencode((string) $name), null, []);
    }

    /** List synchronized message templates */
    public function list(): array
    {
        return $this->client->request('GET', '/v1/templates', null, []);
    }
}
