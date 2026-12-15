<?php
// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

declare(strict_types=1);

namespace PahVenture\Messaging\Resources;

use PahVenture\Messaging\ApiException;
use PahVenture\Messaging\PahVentureClient;
use PahVenture\Messaging\WebhookVerifier;

final class WorkspaceResource
{
    public function __construct(private readonly PahVentureClient $client) {}

    /** Public service availability check */
    public function getHealth(): array
    {
        return $this->client->request('GET', '/health', null, []);
    }

    /** List scoped API keys */
    public function listApiKeys(): array
    {
        return $this->client->request('GET', '/v1/api-keys', null, []);
    }

    /** Create scoped API key with optional line allowlist */
    public function createApiKey(array $body): array
    {
        return $this->client->request('POST', '/v1/api-keys', $body, []);
    }

    /** Revoke an API key */
    public function revokeApiKey(string $keyId): array
    {
        return $this->client->request('DELETE', '/v1/api-keys/' . rawurlencode((string) $keyId), null, []);
    }

    /** Create a hosted USD checkout session for Starter, Pro, Scale, or Pay-as-you-go top-ups */
    public function createBillingCheckout(array $body): array
    {
        return $this->client->request('POST', '/v1/billing/checkout', $body, []);
    }

    /** Toggle opt-in metered overages on or off */
    public function toggleBillingOverages(array $body): array
    {
        return $this->client->request('POST', '/v1/billing/overages', $body, []);
    }

    /** Open the self-service billing portal for invoices, payment methods, and plan changes */
    public function createBillingPortalSession(): array
    {
        return $this->client->request('POST', '/v1/billing/portal', null, []);
    }

    /** Inspect prepaid USD credit balance and ledger history */
    public function getBillingWallet(): array
    {
        return $this->client->request('GET', '/v1/billing/wallet', null, []);
    }

    /** Pre-checkout WhatsApp Business & AI/Developer compatibility checker (no card required) */
    public function checkCompatibility(array $body): array
    {
        return $this->client->request('POST', '/v1/compatibility/check', $body, []);
    }

    /** Current authenticated identity, email verification state, and workspace memberships */
    public function getCurrentIdentity(): array
    {
        return $this->client->request('GET', '/v1/me', null, []);
    }

    /** Incremental messaging event feed */
    public function getStateEvents(?int $sinceSeq = null, ?int $limit = null, ?string $lineId = null): array
    {
        $query = [];
        if ($sinceSeq !== null) { $query['since_seq'] = $sinceSeq; }
        if ($limit !== null) { $query['limit'] = $limit; }
        if ($lineId !== null) { $query['line_id'] = $lineId; }
        return $this->client->request('GET', '/v1/state/events', null, $query);
    }

    /** Workspace messaging summary counters */
    public function getStateSummary(): array
    {
        return $this->client->request('GET', '/v1/state/summary', null, []);
    }

    /** Current plan quotas, fair-metering breakdown, next-invoice estimator, USD wallet balance, and live usage */
    public function getAccountUsage(): array
    {
        return $this->client->request('GET', '/v1/usage', null, []);
    }
}
