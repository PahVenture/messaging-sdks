<?php
// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.

declare(strict_types=1);

namespace PahVenture\Messaging\Resources;

use PahVenture\Messaging\ApiException;
use PahVenture\Messaging\PahVentureClient;
use PahVenture\Messaging\WebhookVerifier;

final class MediaResource
{
    public function __construct(private readonly PahVentureClient $client) {}

    /** List stored media files and 512x512 WebP stickers (includes ready-to-render preview_url) */
    public function list(): array
    {
        return $this->client->request('GET', '/v1/media', null, []);
    }

    /** Import a media file (up to 25 MB) directly from a public or presigned HTTPS URL server-side with SSRF, WhatsApp, and quota validation */
    public function uploadFromUrl(array $body): array
    {
        return $this->client->request('POST', '/v1/media/from-url', $body, []);
    }

    /** Step 1: Prepare a signed large-media upload session (up to 16 MB video/audio, 5 MB image, 100 MB document) */
    public function prepareUpload(array $body): array
    {
        return $this->client->request('POST', '/v1/media/uploads/prepare', $body, []);
    }

    /** Step 3: Verify SHA-256 & WhatsApp constraints, register reusable file_id, and return signed download URL */
    public function finalizeUpload(string $uploadId): array
    {
        return $this->client->request('POST', '/v1/media/uploads/' . rawurlencode((string) $uploadId) . '/finalize', null, []);
    }

    /** Stream download of stored media or sticker */
    public function download(string $fileId): string
    {
        return $this->client->requestBinary('GET', '/v1/media/' . rawurlencode((string) $fileId), []);
    }

    /** Generate a short-lived streaming signed download URL */
    public function getSignedUrl(string $fileId, ?int $ttlSecs = null): array
    {
        $query = [];
        if ($ttlSecs !== null) { $query['ttl_secs'] = $ttlSecs; }
        return $this->client->request('GET', '/v1/media/' . rawurlencode((string) $fileId) . '/signed-url', null, $query);
    }
    /** High-level 3-step media upload: prepare -> PUT bytes -> finalize with SHA-256 verification. */
    public function uploadFile(
        string $bytes,
        string $fileName,
        string $mimeType,
        string $kind,
        ?string $phoneNumberId = null,
        string $uploadTarget = 'auto',
    ): array {
        $req = [
            'file_name' => $fileName,
            'mime_type' => $mimeType,
            'size' => strlen($bytes),
            'kind' => $kind,
            'sha256' => hash('sha256', $bytes),
            'upload_target' => $uploadTarget,
        ];
        if ($phoneNumberId !== null) {
            $req['phone_number_id'] = $phoneNumberId;
        }
        $prepared = $this->prepareUpload($req);
        $uploadUrl = (string) ($prepared['upload_url'] ?? '');
        $uploadId = (string) ($prepared['upload_id'] ?? '');
        if ($uploadUrl === '' || $uploadId === '') {
            throw new ApiException('Missing upload_url or upload_id', 500, 'invalid_upload_session');
        }
        $headers = is_array($prepared['headers'] ?? null) ? $prepared['headers'] : [];
        $hasCt = false;
        foreach (array_keys($headers) as $k) {
            if (strtolower((string) $k) === 'content-type') {
                $hasCt = true;
            }
        }
        if (!$hasCt) {
            $headers['Content-Type'] = $mimeType;
        }
        $method = (string) ($prepared['method'] ?? 'PUT');
        $this->client->uploadRaw($uploadUrl, $method, $bytes, $headers);
        return $this->finalizeUpload($uploadId);
    }
}
