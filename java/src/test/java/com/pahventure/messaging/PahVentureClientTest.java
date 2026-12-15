package com.pahventure.messaging;

import static org.junit.jupiter.api.Assertions.*;

import com.pahventure.messaging.model.FinalizedMediaResponse;
import com.pahventure.messaging.model.SendMessageResponse;
import com.sun.net.httpserver.HttpServer;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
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
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        int port = server.getAddress().getPort();
        server.createContext("/v1/media/uploads/prepare", ex -> {
            String json = "{\"upload_id\":\"upl_j1\",\"method\":\"PUT\",\"upload_url\":\"http://127.0.0.1:"
                    + port + "/put/upl_j1\",\"headers\":{\"Content-Type\":\"image/webp\"}}";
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
                    "RIFFwebp".getBytes(StandardCharsets.UTF_8), "sticker.webp", "image/webp", "sticker", null);
            assertEquals("fil_j1", res.getFileId());
            assertEquals("RIFFwebp", new String(uploaded.get(), StandardCharsets.UTF_8));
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

        assertTrue(WebhookVerifier.verify(
                payload, Map.of("Authorization", "Bearer my_tok"), "my_tok", "bearer", null, 300, now));
    }
}
