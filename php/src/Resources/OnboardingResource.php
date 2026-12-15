<?php
// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

declare(strict_types=1);

namespace PahVenture\Messaging\Resources;

use PahVenture\Messaging\ApiException;
use PahVenture\Messaging\PahVentureClient;
use PahVenture\Messaging\WebhookVerifier;

final class OnboardingResource
{
    public function __construct(private readonly PahVentureClient $client) {}

    /** List Third-Party SaaS end-customer connect sessions (`external_ref`) */
    public function listConnectSessions(): array
    {
        return $this->client->request('GET', '/v1/onboarding/connect-sessions', null, []);
    }

    /** Create a temporary Third-Party SaaS connect session URL bound to your `external_ref` */
    public function createConnectSession(array $body): array
    {
        return $this->client->request('POST', '/v1/onboarding/connect-sessions', $body, []);
    }

    /** Revoke an isolated Third-Party SaaS connect session */
    public function revokeConnectSession(string $sessionId): array
    {
        return $this->client->request('DELETE', '/v1/onboarding/connect-sessions/' . rawurlencode((string) $sessionId), null, []);
    }

    /** Issue a short-lived single-use onboarding handoff URL to link a WhatsApp Business line */
    public function createLink(?array $body = null): array
    {
        return $this->client->request('POST', '/v1/onboarding/link', $body, []);
    }
}
