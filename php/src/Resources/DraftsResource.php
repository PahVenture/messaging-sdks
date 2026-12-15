<?php
// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

declare(strict_types=1);

namespace PahVenture\Messaging\Resources;

use PahVenture\Messaging\ApiException;
use PahVenture\Messaging\PahVentureClient;
use PahVenture\Messaging\WebhookVerifier;

final class DraftsResource
{
    public function __construct(private readonly PahVentureClient $client) {}

    /** List Human-Approval AI Reply Drafts */
    public function list(?string $status = null): array
    {
        $query = [];
        if ($status !== null) { $query['status'] = $status; }
        return $this->client->request('GET', '/v1/drafts', null, $query);
    }

    /** Stage an AI reply draft for human approval before sending on WhatsApp */
    public function create(array $body): array
    {
        return $this->client->request('POST', '/v1/drafts', $body, []);
    }

    /** Approve and immediately send a pending AI reply draft on WhatsApp */
    public function approve(string $draftId): array
    {
        return $this->client->request('POST', '/v1/drafts/' . rawurlencode((string) $draftId) . '/approve', null, []);
    }

    /** Reject a pending AI reply draft without sending */
    public function reject(string $draftId): array
    {
        return $this->client->request('POST', '/v1/drafts/' . rawurlencode((string) $draftId) . '/reject', null, []);
    }
}
