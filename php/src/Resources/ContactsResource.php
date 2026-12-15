<?php
// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

declare(strict_types=1);

namespace PahVenture\Messaging\Resources;

use PahVenture\Messaging\ApiException;
use PahVenture\Messaging\PahVentureClient;
use PahVenture\Messaging\WebhookVerifier;

final class ContactsResource
{
    public function __construct(private readonly PahVentureClient $client) {}

    /** List WhatsApp contacts */
    public function list(): array
    {
        return $this->client->request('GET', '/v1/contacts', null, []);
    }

    /** Create or update contact */
    public function upsert(array $body): array
    {
        return $this->client->request('POST', '/v1/contacts', $body, []);
    }

    /** Block WhatsApp users */
    public function blockUsers(string $phoneNumberId, array $body): array
    {
        return $this->client->request('POST', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/block-users', $body, []);
    }

    /** Unblock WhatsApp users */
    public function unblockUsers(string $phoneNumberId, array $body): array
    {
        return $this->client->request('DELETE', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/block-users', $body, []);
    }
}
