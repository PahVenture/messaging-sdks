<?php
// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

declare(strict_types=1);

namespace PahVenture\Messaging\Resources;

use PahVenture\Messaging\ApiException;
use PahVenture\Messaging\PahVentureClient;
use PahVenture\Messaging\WebhookVerifier;

final class LinesResource
{
    public function __construct(private readonly PahVentureClient $client) {}

    /** List connected WhatsApp Business lines (unlimited lines, $0/line) including `delivery_mode` */
    public function list(): array
    {
        return $this->client->request('GET', '/v1/lines', null, []);
    }

    /** Coexistence device sync progress (contacts & 6-month history) */
    public function getSyncState(): array
    {
        return $this->client->request('GET', '/v1/lines/sync-state', null, []);
    }

    /** Configure conversational automation (slash commands & ice breakers) */
    public function configureAutomation(string $phoneNumberId, array $body): array
    {
        return $this->client->request('POST', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/automation', $body, []);
    }

    /** Switch line between `full_memory` and `direct_relay` */
    public function setDeliveryMode(string $phoneNumberId, array $body): array
    {
        return $this->client->request('POST', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/delivery-mode', $body, []);
    }

    /** Get WhatsApp Business Display Name verification and re-registration status */
    public function getDisplayNameStatus(string $phoneNumberId): array
    {
        return $this->client->request('GET', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/display-name', null, []);
    }

    /** Request a WhatsApp Business Display Name change via Meta verification */
    public function updateDisplayName(string $phoneNumberId, array $body): array
    {
        return $this->client->request('POST', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/display-name', $body, []);
    }

    /** Get WhatsApp Business Profile (about, address, description, email, profile photo, websites, vertical) */
    public function getBusinessProfile(string $phoneNumberId): array
    {
        return $this->client->request('GET', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/profile', null, []);
    }

    /** Update WhatsApp Business Profile fields including optional `profile_picture_file_id` */
    public function updateBusinessProfile(string $phoneNumberId, array $body): array
    {
        return $this->client->request('POST', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/profile', $body, []);
    }

    /** List WhatsApp QR codes & short links */
    public function listQrCodes(string $phoneNumberId): array
    {
        return $this->client->request('GET', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/qr-codes', null, []);
    }

    /** Create QR code */
    public function createQrCode(string $phoneNumberId, array $body): array
    {
        return $this->client->request('POST', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/qr-codes', $body, []);
    }

    /** Delete QR code */
    public function deleteQrCode(string $phoneNumberId, string $code): array
    {
        return $this->client->request('DELETE', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/qr-codes/' . rawurlencode((string) $code), null, []);
    }

    /** Trigger Coexistence contacts/history sync within 24h window */
    public function triggerCoexistenceSync(string $phoneNumberId): array
    {
        return $this->client->request('POST', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/sync', null, []);
    }
}
