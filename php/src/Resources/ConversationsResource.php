<?php
// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

declare(strict_types=1);

namespace PahVenture\Messaging\Resources;

use PahVenture\Messaging\ApiException;
use PahVenture\Messaging\PahVentureClient;
use PahVenture\Messaging\WebhookVerifier;

final class ConversationsResource
{
    public function __construct(private readonly PahVentureClient $client) {}

    /** List conversations with unread counts and 24h service windows */
    public function list(): array
    {
        return $this->client->request('GET', '/v1/conversations', null, []);
    }

    /** List conversation message history including inline signed sticker and media URLs */
    public function listMessages(string $conversationId): array
    {
        return $this->client->request('GET', '/v1/conversations/' . rawurlencode((string) $conversationId) . '/messages', null, []);
    }

    /** Full-text message search */
    public function searchMessages(string $q): array
    {
        $query = [];
        if ($q !== null) { $query['q'] = $q; }
        return $this->client->request('GET', '/v1/messages/search', null, $query);
    }
}
