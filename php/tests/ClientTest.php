<?php

declare(strict_types=1);

namespace PahVenture\Messaging\Tests;

use PahVenture\Messaging\ApiException;
use PahVenture\Messaging\PahVentureClient;
use PahVenture\Messaging\WebhookVerifier;
use PHPUnit\Framework\TestCase;

final class ClientTest extends TestCase
{
    public function testSendTextSendsBearerHeaderAndBody(): void
    {
        $captured = [];
        $client = new PahVentureClient(
            apiKey: 'pvm_php_key',
            baseUrl: 'https://example.test',
            httpHandler: static function (string $method, string $url, array $headers, ?string $body) use (&$captured): array {
                $captured = compact('method', 'url', 'headers', 'body');
                return [
                    'status' => 200,
                    'body' => json_encode(['message_id' => 'msg_php', 'wamid' => 'wamid.php1', 'cursor_seq' => 5], JSON_THROW_ON_ERROR),
                ];
            },
        );

        $resp = $client->messages->sendText('12345', '573001234567', 'Hola PHP');
        $this->assertSame('POST', $captured['method']);
        $this->assertSame('https://example.test/v1/lines/12345/messages', $captured['url']);
        $this->assertSame('Bearer pvm_php_key', $captured['headers']['Authorization']);
        $this->assertSame('wamid.php1', $resp['wamid']);
    }

    public function testUploadFileExecutesThreeStepFlow(): void
    {
        $uploaded = '';
        $client = new PahVentureClient(
            apiKey: 'pvm_php_key',
            baseUrl: 'https://example.test',
            httpHandler: static function (string $method, string $url, array $headers, ?string $body) use (&$uploaded): array {
                if ($method === 'POST' && str_ends_with($url, '/v1/media/uploads/prepare')) {
                    return [
                        'status' => 201,
                        'body' => json_encode([
                            'upload_id' => 'upl_php1',
                            'method' => 'PUT',
                            'upload_url' => 'https://storage.example.test/upl_php1',
                            'headers' => ['Content-Type' => 'image/webp'],
                        ], JSON_THROW_ON_ERROR),
                    ];
                }
                if ($method === 'PUT' && $url === 'https://storage.example.test/upl_php1') {
                    $uploaded = (string) $body;
                    return ['status' => 200, 'body' => ''];
                }
                if ($method === 'POST' && str_ends_with($url, '/v1/media/uploads/upl_php1/finalize')) {
                    return [
                        'status' => 200,
                        'body' => json_encode(['ok' => true, 'file_id' => 'fil_php1'], JSON_THROW_ON_ERROR),
                    ];
                }
                return ['status' => 404, 'body' => ''];
            },
        );

        $res = $client->media->uploadFile('RIFFwebp', 'sticker.webp', 'image/webp', 'sticker');
        $this->assertSame('fil_php1', $res['file_id']);
        $this->assertSame('RIFFwebp', $uploaded);
    }

    public function testThrowsApiExceptionOnError(): void
    {
        $client = new PahVentureClient(
            apiKey: 'bad',
            baseUrl: 'https://example.test',
            httpHandler: static fn (): array => [
                'status' => 401,
                'body' => '{"error":"unauthorized","message":"Invalid key","request_id":"req_p1"}',
            ],
        );

        $this->expectException(ApiException::class);
        $client->lines->list();
    }

    public function testVerifiesAllWebhookFormats(): void
    {
        $payload = '{"event":"message.inbound"}';
        $now = 1770000000;
        $secret = 'whsec_' . base64_encode('pvm-unit-test-signing-key');

        $pvmHex = hash_hmac('sha256', $now . '.' . $payload, $secret);
        $this->assertTrue(WebhookVerifier::verify($payload, ['X-PVM-Signature-256' => "t={$now},v1={$pvmHex}"], $secret, 'pvm', null, 300, $now));
        $this->assertFalse(WebhookVerifier::verify($payload, ['X-PVM-Signature-256' => "t={$now},v1={$pvmHex}"], $secret, 'pvm', null, 300, $now + 900));
        $this->assertTrue(WebhookVerifier::verify($payload, ['Stripe-Signature' => "t={$now},v1={$pvmHex}"], $secret, 'stripe', null, 300, $now));

        $stdKey = (string) base64_decode(substr($secret, 6), true);
        $stdB64 = base64_encode(hash_hmac('sha256', "dlv_1.{$now}.{$payload}", $stdKey, true));
        $this->assertTrue(WebhookVerifier::verify(
            $payload,
            ['webhook-id' => 'dlv_1', 'webhook-timestamp' => (string) $now, 'webhook-signature' => "v1,{$stdB64}"],
            $secret,
            'standard_webhooks',
            null,
            300,
            $now,
        ));

        $urlSafeKey = (string) hex2bin('fbffbffe3e7f01020304');
        $urlSafeSecret = 'whsec' . '_' . rtrim(strtr(base64_encode($urlSafeKey), '+/', '-_'), '=');
        $stdNoPadSecret = 'whsec' . '_' . rtrim(base64_encode($urlSafeKey), '=');
        $urlB64 = base64_encode(hash_hmac('sha256', "dlv_2.{$now}.{$payload}", $urlSafeKey, true));
        $urlHeaders = ['webhook-id' => 'dlv_2', 'webhook-timestamp' => (string) $now, 'webhook-signature' => "v1,{$urlB64}"];
        $this->assertTrue(WebhookVerifier::verify($payload, $urlHeaders, $urlSafeSecret, 'standard_webhooks', null, 300, $now));
        $this->assertTrue(WebhookVerifier::verify($payload, $urlHeaders, $stdNoPadSecret, 'standard_webhooks', null, 300, $now));

        $invalidSecret = 'whsec' . '_' . 'not!valid-base64';
        $rawB64 = base64_encode(hash_hmac('sha256', "dlv_3.{$now}.{$payload}", $invalidSecret, true));
        $this->assertTrue(WebhookVerifier::verify(
            $payload,
            ['webhook-id' => 'dlv_3', 'webhook-timestamp' => (string) $now, 'webhook-signature' => "v1,{$rawB64}"],
            $invalidSecret,
            'standard_webhooks',
            null,
            300,
            $now,
        ));

        $ghHex = hash_hmac('sha256', $payload, $secret);
        $this->assertTrue(WebhookVerifier::verify($payload, ['X-Hub-Signature-256' => "sha256={$ghHex}"], $secret, 'github'));
        $this->assertTrue(WebhookVerifier::verify($payload, ['Authorization' => 'Bearer my_tok'], 'my_tok', 'bearer'));
    }

    public function testEmptyBodyEncodesAsObjectAndDedupsAuthHeader(): void
    {
        $captured = [];
        $client = new PahVentureClient(
            apiKey: 'pvm_php_key',
            baseUrl: 'https://example.test',
            defaultHeaders: ['authorization' => 'Bearer stale'],
            httpHandler: static function (string $method, string $url, array $headers, ?string $body) use (&$captured): array {
                $captured = compact('headers', 'body');
                return ['status' => 200, 'body' => '{"ok":true}'];
            },
        );

        $client->messages->markRead('12345', 'wamid.1', []);
        $this->assertSame('{}', $captured['body']);
        $authKeys = array_values(array_filter(array_keys($captured['headers']), static fn (string $k): bool => strtolower($k) === 'authorization'));
        $this->assertSame(['Authorization'], $authKeys);
        $this->assertSame('Bearer pvm_php_key', $captured['headers']['Authorization']);
    }

    public function testThrowsOnInvalidJsonResponse(): void
    {
        $client = new PahVentureClient(
            apiKey: 'pvm_php_key',
            baseUrl: 'https://example.test',
            httpHandler: static fn (): array => ['status' => 200, 'body' => '{not-json'],
        );

        try {
            $client->lines->list();
            $this->fail('Expected ApiException on malformed JSON');
        } catch (ApiException $e) {
            $this->assertSame('parse_error', $e->errorCode);
        }
    }
}
