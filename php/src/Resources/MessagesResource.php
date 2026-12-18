<?php
// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

declare(strict_types=1);

namespace PahVenture\Messaging\Resources;

use PahVenture\Messaging\ApiException;
use PahVenture\Messaging\PahVentureClient;
use PahVenture\Messaging\WebhookVerifier;

final class MessagesResource
{
    public function __construct(private readonly PahVentureClient $client) {}

    /** Send a WhatsApp message (text, reply, media, sticker, location, contacts, reaction, interactive, template) */
    public function send(string $phoneNumberId, array $body): array
    {
        return $this->client->request('POST', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/messages', $body, []);
    }

    /** Send a 512x512 WebP sticker followed by an audio clip or voice note (two-message combo) */
    public function sendStickerCombo(string $phoneNumberId, array $body): array
    {
        return $this->client->request('POST', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/messages/sticker-combo', $body, []);
    }

    /** Mark message as read with optional typing indicator */
    public function markRead(string $phoneNumberId, string $wamid, ?array $body = null): array
    {
        return $this->client->request('POST', '/v1/lines/' . rawurlencode((string) $phoneNumberId) . '/messages/' . rawurlencode((string) $wamid) . '/read', $body, []);
    }
    /** Convenience helper: send a WhatsApp text message. */
    public function sendText(string $phoneNumberId, string $to, string $body, ?bool $previewUrl = null): array
    {
        $text = ['body' => $body];
        if ($previewUrl !== null) {
            $text['preview_url'] = $previewUrl;
        }
        return $this->send($phoneNumberId, ['to' => $to, 'type' => 'text', 'text' => $text]);
    }

    /** Convenience helper: send an approved WhatsApp template message. */
    public function sendTemplate(string $phoneNumberId, string $to, array $template): array
    {
        return $this->send($phoneNumberId, ['to' => $to, 'type' => 'template', 'template' => $template]);
    }

    /** Convenience helper: send a 512x512 WebP sticker. */
    public function sendSticker(string $phoneNumberId, string $to, array $attachment): array
    {
        return $this->send($phoneNumberId, ['to' => $to, 'type' => 'sticker', 'sticker' => $attachment]);
    }
}
