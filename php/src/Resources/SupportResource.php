<?php
// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

declare(strict_types=1);

namespace PahVenture\Messaging\Resources;

use PahVenture\Messaging\ApiException;
use PahVenture\Messaging\PahVentureClient;
use PahVenture\Messaging\WebhookVerifier;

final class SupportResource
{
    public function __construct(private readonly PahVentureClient $client) {}

    /** List support / PQR tickets isolated to the current workspace */
    public function listTickets(?string $status = null, ?int $limit = null): array
    {
        $query = [];
        if ($status !== null) { $query['status'] = $status; }
        if ($limit !== null) { $query['limit'] = $limit; }
        return $this->client->request('GET', '/v1/support/tickets', null, $query);
    }

    /** Create a support / PQR ticket with idempotency_key, structured metadata, and optional file attachments */
    public function createTicket(array $body): array
    {
        return $this->client->request('POST', '/v1/support/tickets', $body, []);
    }

    /** Inspect a workspace support / PQR ticket with live status and public support comments */
    public function getTicket(string $ticketId): array
    {
        return $this->client->request('GET', '/v1/support/tickets/' . rawurlencode((string) $ticketId), null, []);
    }

    /** Close an open, in_progress, or reopened support / PQR ticket */
    public function closeTicket(string $ticketId, ?array $body = null): array
    {
        return $this->client->request('POST', '/v1/support/tickets/' . rawurlencode((string) $ticketId) . '/close', $body, []);
    }

    /** Add a customer comment and optional media library attachments to an existing support ticket */
    public function addComment(string $ticketId, array $body): array
    {
        return $this->client->request('POST', '/v1/support/tickets/' . rawurlencode((string) $ticketId) . '/comments', $body, []);
    }

    /** Reopen a previously resolved or closed support / PQR ticket */
    public function reopenTicket(string $ticketId): array
    {
        return $this->client->request('POST', '/v1/support/tickets/' . rawurlencode((string) $ticketId) . '/reopen', null, []);
    }
}
