package com.pahventure.messaging;

import static org.junit.jupiter.api.Assertions.*;

import com.fasterxml.jackson.core.type.TypeReference;
import com.pahventure.messaging.model.FinalizedMediaResponse;
import com.pahventure.messaging.model.SendMessageResponse;
import com.sun.net.httpserver.HttpServer;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.Test;

class PahVentureClientTest {
    @Test
    void sendsTextWithAuthHeader() throws Exception {
        AtomicReference<String> auth = new AtomicReference<>();
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/v1/lines/555/messages", ex -> {
            auth.set(ex.getRequestHeaders().getFirst("Authorization"));
            byte[] resp = "{\"message_id\":\"msg_j1\",\"wamid\":\"wamid.java\",\"cursor_seq\":3}".getBytes(StandardCharsets.UTF_8);
            ex.getResponseHeaders().add("Content-Type", "application/json");
            ex.sendResponseHeaders(200, resp.length);
            try (OutputStream os = ex.getResponseBody()) { os.write(resp); }
        });
        server.start();
        try {
            PahVentureClient client = PahVentureClient.builder("pvm_java_key")
                    .baseUrl("http://127.0.0.1:" + server.getAddress().getPort())
                    .build();
            SendMessageResponse res = client.messages().sendText("555", "573001234567", "Hola Java");
            assertEquals("Bearer pvm_java_key", auth.get());
            assertEquals("wamid.java", res.getWamid());
            assertEquals(3L, res.getCursorSeq());
        } finally {
            server.stop(0);
        }
    }

    @Test
    void uploadsFileInThreeSteps() throws Exception {
        AtomicReference<byte[]> uploaded = new AtomicReference<>();
        AtomicReference<String> prepareBody = new AtomicReference<>();
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        int port = server.getAddress().getPort();
        server.createContext("/v1/media/uploads/prepare", ex -> {
            prepareBody.set(new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            String json = "{\"upload_id\":\"upl_j1\",\"method\":\"PUT\",\"upload_url\":\"http://127.0.0.1:"
                    + port + "/put/upl_j1\",\"headers\":{\"Content-Type\":\"image/webp\",\"Content-Length\":\"8\",\"Host\":\"127.0.0.1\"}}";
            byte[] resp = json.getBytes(StandardCharsets.UTF_8);
            ex.sendResponseHeaders(201, resp.length);
            try (OutputStream os = ex.getResponseBody()) { os.write(resp); }
        });
        server.createContext("/put/upl_j1", ex -> {
            uploaded.set(ex.getRequestBody().readAllBytes());
            ex.sendResponseHeaders(200, -1);
            ex.close();
        });
        server.createContext("/v1/media/uploads/upl_j1/finalize", ex -> {
            byte[] resp = "{\"ok\":true,\"file_id\":\"fil_j1\",\"upload_id\":\"upl_j1\"}".getBytes(StandardCharsets.UTF_8);
            ex.sendResponseHeaders(200, resp.length);
            try (OutputStream os = ex.getResponseBody()) { os.write(resp); }
        });
        server.start();
        try {
            PahVentureClient client = PahVentureClient.builder("pvm_java_key")
                    .baseUrl("http://127.0.0.1:" + port)
                    .build();
            FinalizedMediaResponse res = client.media().uploadFile(
                    "RIFFwebp".getBytes(StandardCharsets.UTF_8), "sticker.webp", "image/webp", "sticker", null, "direct");
            assertEquals("fil_j1", res.getFileId());
            assertEquals("RIFFwebp", new String(uploaded.get(), StandardCharsets.UTF_8));
            assertTrue(prepareBody.get().contains("\"upload_target\":\"direct\""));
        } finally {
            server.stop(0);
        }
    }

    @Test
    void verifiesWebhookSignatures() throws Exception {
        byte[] payload = "{\"event\":\"message.inbound\"}".getBytes(StandardCharsets.UTF_8);
        long now = 1770000000L;
        String secret = "whsec_" + Base64.getEncoder().encodeToString("pvm-unit-test-signing-key".getBytes(StandardCharsets.UTF_8));

        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        mac.update((now + ".").getBytes(StandardCharsets.UTF_8));
        byte[] digest = mac.doFinal(payload);
        StringBuilder hex = new StringBuilder();
        for (byte b : digest) hex.append(String.format("%02x", b));

        assertTrue(WebhookVerifier.verify(
                payload, Map.of("X-PVM-Signature-256", "t=" + now + ",v1=" + hex), secret, "pvm", null, 300, now));
        assertFalse(WebhookVerifier.verify(
                payload, Map.of("X-PVM-Signature-256", "t=" + now + ",v1=" + hex), secret, "pvm", null, 300, now + 900));

        byte[] stdKey = Base64.getDecoder().decode(secret.substring(6));
        Mac stdMac = Mac.getInstance("HmacSHA256");
        stdMac.init(new SecretKeySpec(stdKey, "HmacSHA256"));
        stdMac.update(("dlv_1." + now + ".").getBytes(StandardCharsets.UTF_8));
        String stdB64 = Base64.getEncoder().encodeToString(stdMac.doFinal(payload));
        assertTrue(WebhookVerifier.verify(
                payload,
                Map.of("webhook-id", "dlv_1", "webhook-timestamp", String.valueOf(now), "webhook-signature", "v1," + stdB64),
                secret, "standard_webhooks", null, 300, now));

        byte[] urlSafeKey = new byte[] {(byte) 0xfb, (byte) 0xff, (byte) 0xbf, (byte) 0xfe, 0x3e, 0x7f, 0x01, 0x02, 0x03, 0x04};
        String urlSafeSecret = "whsec" + "_" + Base64.getUrlEncoder().withoutPadding().encodeToString(urlSafeKey);
        String stdNoPadSecret = "whsec" + "_" + Base64.getEncoder().withoutPadding().encodeToString(urlSafeKey);
        Mac urlMac = Mac.getInstance("HmacSHA256");
        urlMac.init(new SecretKeySpec(urlSafeKey, "HmacSHA256"));
        urlMac.update(("dlv_2." + now + ".").getBytes(StandardCharsets.UTF_8));
        String urlB64 = Base64.getEncoder().encodeToString(urlMac.doFinal(payload));
        Map<String, String> urlHeaders = Map.of(
                "webhook-id", "dlv_2", "webhook-timestamp", String.valueOf(now), "webhook-signature", "v1," + urlB64);
        PahVentureClient client = PahVentureClient.builder("pvm_java_key").build();
        assertTrue(client.webhooks().verifySignature(payload, urlHeaders, urlSafeSecret, "standard_webhooks", null, 300, now));
        assertTrue(WebhookVerifier.verify(payload, urlHeaders, stdNoPadSecret, "standard_webhooks", null, 300, now));

        String invalidSecret = "whsec" + "_" + "not!valid-base64";
        Mac rawMac = Mac.getInstance("HmacSHA256");
        rawMac.init(new SecretKeySpec(invalidSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        rawMac.update(("dlv_3." + now + ".").getBytes(StandardCharsets.UTF_8));
        String rawB64 = Base64.getEncoder().encodeToString(rawMac.doFinal(payload));
        assertTrue(WebhookVerifier.verify(
                payload,
                Map.of("webhook-id", "dlv_3", "webhook-timestamp", String.valueOf(now), "webhook-signature", "v1," + rawB64),
                invalidSecret, "standard_webhooks", null, 300, now));

        assertTrue(WebhookVerifier.verify(
                payload, Map.of("Authorization", "Bearer my_tok"), "my_tok", "bearer", null, 300, now));
    }

    @Test
    void emptyBodyForListReturnsEmptyList() throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/v1/empty-list", ex -> {
            ex.sendResponseHeaders(200, -1);
            ex.close();
        });
        server.start();
        try {
            PahVentureClient client = PahVentureClient.builder("pvm_java_key")
                    .baseUrl("http://127.0.0.1:" + server.getAddress().getPort())
                    .build();
            List<String> items = client.requestType("GET", "/v1/empty-list", null, null, new TypeReference<List<String>>() {});
            assertNotNull(items);
            assertTrue(items.isEmpty());
        } finally {
            server.stop(0);
        }
    }
}
