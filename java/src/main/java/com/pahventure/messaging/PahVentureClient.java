// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.pahventure.messaging.model.*;
import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

public class PahVentureClient {
    public static final String DEFAULT_BASE_URL = "https://messaging.pahventure.com";
    private static final Set<String> RESTRICTED_UPLOAD_HEADERS = Set.of(
            "content-length", "host", "connection", "date", "expect", "upgrade");

    private final String apiKey;
    private final String baseUrl;
    private final Duration timeout;
    private final HttpClient httpClient;
    private final ObjectMapper mapper;

    private final LinesResource lines;
    private final MessagesResource messages;
    private final ConversationsResource conversations;
    private final ContactsResource contacts;
    private final MediaResource media;
    private final TemplatesResource templates;
    private final DraftsResource drafts;
    private final WebhooksResource webhooks;
    private final OnboardingResource onboarding;
    private final SupportResource support;
    private final WorkspaceResource workspace;

    private PahVentureClient(Builder builder) {
        this.apiKey = builder.apiKey;
        this.baseUrl = builder.baseUrl.replaceAll("/+$", "");
        this.timeout = builder.timeout;
        this.httpClient = builder.httpClient != null
                ? builder.httpClient
                : HttpClient.newBuilder().connectTimeout(this.timeout).build();
        this.mapper = new ObjectMapper();
        this.lines = new LinesResource(this);
        this.messages = new MessagesResource(this);
        this.conversations = new ConversationsResource(this);
        this.contacts = new ContactsResource(this);
        this.media = new MediaResource(this);
        this.templates = new TemplatesResource(this);
        this.drafts = new DraftsResource(this);
        this.webhooks = new WebhooksResource(this);
        this.onboarding = new OnboardingResource(this);
        this.support = new SupportResource(this);
        this.workspace = new WorkspaceResource(this);
    }

    public static Builder builder(String apiKey) {
        return new Builder().apiKey(apiKey);
    }

    public static Builder builder() {
        return new Builder();
    }

    public static final class Builder {
        private String apiKey;
        private String baseUrl = DEFAULT_BASE_URL;
        private Duration timeout = Duration.ofSeconds(30);
        private HttpClient httpClient;

        public Builder apiKey(String apiKey) { this.apiKey = apiKey; return this; }
        public Builder baseUrl(String baseUrl) { this.baseUrl = baseUrl; return this; }
        public Builder timeout(Duration timeout) { this.timeout = timeout; return this; }
        public Builder httpClient(HttpClient httpClient) { this.httpClient = httpClient; return this; }
        public PahVentureClient build() { return new PahVentureClient(this); }
    }

    public LinesResource lines() { return this.lines; }
    public MessagesResource messages() { return this.messages; }
    public ConversationsResource conversations() { return this.conversations; }
    public ContactsResource contacts() { return this.contacts; }
    public MediaResource media() { return this.media; }
    public TemplatesResource templates() { return this.templates; }
    public DraftsResource drafts() { return this.drafts; }
    public WebhooksResource webhooks() { return this.webhooks; }
    public OnboardingResource onboarding() { return this.onboarding; }
    public SupportResource support() { return this.support; }
    public WorkspaceResource workspace() { return this.workspace; }

    static String encodePath(Object value) {
        return URLEncoder.encode(String.valueOf(value), StandardCharsets.UTF_8).replace("+", "%20");
    }

    static String sha256Hex(byte[] data) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(data);
            StringBuilder sb = new StringBuilder(digest.length * 2);
            for (byte b : digest) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }

    private URI buildUri(String path, Map<String, String> query) {
        StringBuilder sb = new StringBuilder(baseUrl).append(path);
        if (query != null && !query.isEmpty()) {
            sb.append('?');
            boolean first = true;
            for (Map.Entry<String, String> e : query.entrySet()) {
                if (!first) sb.append('&');
                first = false;
                sb.append(URLEncoder.encode(e.getKey(), StandardCharsets.UTF_8))
                  .append('=')
                  .append(URLEncoder.encode(e.getValue(), StandardCharsets.UTF_8));
            }
        }
        return URI.create(sb.toString());
    }

    private HttpRequest buildRequest(String method, String path, Map<String, String> query, Object body, boolean binary) {
        try {
            HttpRequest.Builder rb = HttpRequest.newBuilder()
                    .uri(buildUri(path, query))
                    .timeout(timeout)
                    .header("Accept", binary ? "*/*" : "application/json")
                    .header("User-Agent", "pahventure-messaging-java/0.1.0");
            if (apiKey != null && !apiKey.isBlank()) {
                rb.header("Authorization", "Bearer " + apiKey);
            }
            if (body != null) {
                byte[] json = mapper.writeValueAsBytes(body);
                rb.header("Content-Type", "application/json");
                rb.method(method, HttpRequest.BodyPublishers.ofByteArray(json));
            } else {
                rb.method(method, HttpRequest.BodyPublishers.noBody());
            }
            return rb.build();
        } catch (IOException e) {
            throw new ApiException("Failed to serialize request body: " + e.getMessage(), 0, "serialization_error", null, null);
        }
    }

    <T> T request(String method, String path, Map<String, String> query, Object body, Class<T> responseClass) {
        String raw = executeJson(method, path, query, body);
        try {
            if (raw == null || raw.isBlank()) {
                boolean isList = Collection.class.isAssignableFrom(responseClass) || responseClass.isArray();
                return mapper.readValue(isList ? "[]" : "{}", responseClass);
            }
            return mapper.readValue(raw, responseClass);
        } catch (IOException e) {
            throw new ApiException("Failed to parse JSON response: " + e.getMessage(), 500, "parse_error", null, raw);
        }
    }

    <T> T requestType(String method, String path, Map<String, String> query, Object body, TypeReference<T> ref) {
        String raw = executeJson(method, path, query, body);
        try {
            if (raw == null || raw.isBlank()) {
                var javaType = mapper.constructType(ref);
                boolean isList = javaType.isCollectionLikeType() || javaType.isArrayType();
                return mapper.readValue(isList ? "[]" : "{}", ref);
            }
            return mapper.readValue(raw, ref);
        } catch (IOException e) {
            throw new ApiException("Failed to parse JSON response: " + e.getMessage(), 500, "parse_error", null, raw);
        }
    }

    private String executeJson(String method, String path, Map<String, String> query, Object body) {
        try {
            HttpResponse<String> resp = httpClient.send(
                    buildRequest(method, path, query, body, false),
                    HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            String respBody = resp.body();
            if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                throw parseError(resp.statusCode(), resp.headers().firstValue("x-request-id").orElse(null), respBody);
            }
            return respBody != null ? respBody : "";
        } catch (ApiException e) {
            throw e;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ApiException("HTTP request interrupted", 0, "network_error", null, null);
        } catch (Exception e) {
            throw new ApiException("HTTP request failed: " + e.getMessage(), 0, "network_error", null, null);
        }
    }

    byte[] requestBinary(String method, String path, Map<String, String> query) {
        try {
            HttpResponse<byte[]> resp = httpClient.send(
                    buildRequest(method, path, query, null, true),
                    HttpResponse.BodyHandlers.ofByteArray());
            byte[] respBody = resp.body();
            if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                throw parseError(resp.statusCode(), resp.headers().firstValue("x-request-id").orElse(null),
                        respBody == null ? "" : new String(respBody, StandardCharsets.UTF_8));
            }
            return respBody != null ? respBody : new byte[0];
        } catch (ApiException e) {
            throw e;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ApiException("Binary request interrupted", 0, "network_error", null, null);
        } catch (Exception e) {
            throw new ApiException("Binary request failed: " + e.getMessage(), 0, "network_error", null, null);
        }
    }

    void uploadRaw(String targetUrl, String method, byte[] bytes, Map<String, String> headers) {
        try {
            HttpRequest.Builder rb = HttpRequest.newBuilder()
                    .uri(URI.create(targetUrl))
                    .timeout(timeout)
                    .method(method, HttpRequest.BodyPublishers.ofByteArray(bytes));
            if (headers != null) {
                for (Map.Entry<String, String> e : headers.entrySet()) {
                    if (e.getKey() == null || e.getValue() == null) continue;
                    if (RESTRICTED_UPLOAD_HEADERS.contains(e.getKey().toLowerCase(Locale.ROOT))) continue;
                    rb.header(e.getKey(), e.getValue());
                }
            }
            HttpResponse<String> resp = httpClient.send(rb.build(), HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                throw new ApiException("Media upload failed (HTTP " + resp.statusCode() + ")", resp.statusCode(), "media_upload_failed", null, resp.body());
            }
        } catch (ApiException e) {
            throw e;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ApiException("Media upload interrupted", 0, "media_upload_failed", null, null);
        } catch (Exception e) {
            throw new ApiException("Media upload failed: " + e.getMessage(), 0, "media_upload_failed", null, null);
        }
    }

    private ApiException parseError(int status, String headerReqId, String raw) {
        String code = "http_" + status;
        String message = raw == null || raw.isBlank() ? ("HTTP " + status) : raw;
        String requestId = headerReqId;
        try {
            JsonNode node = mapper.readTree(raw);
            if (node.hasNonNull("message")) message = node.get("message").asText();
            else if (node.hasNonNull("error")) message = node.get("error").asText();
            if (node.hasNonNull("error")) code = node.get("error").asText();
            if (node.hasNonNull("request_id")) requestId = node.get("request_id").asText();
        } catch (Exception ignored) {}
        return new ApiException(message, status, code, requestId, raw);
    }

    public static final class LinesResource {
        private final PahVentureClient client;

        private LinesResource(PahVentureClient client) {
            this.client = client;
        }

        public LineListResponse list() {
            return client.request("GET", "/v1/lines", null, null, LineListResponse.class);
        }

        public Map<String, Object> getSyncState() {
            return client.requestType("GET", "/v1/lines/sync-state", null, null, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> configureAutomation(String phoneNumberId, Map<String, Object> body) {
            return client.requestType("POST", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/automation", null, body, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> setDeliveryMode(String phoneNumberId, DeliveryModeRequest body) {
            return client.requestType("POST", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/delivery-mode", null, body, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> getDisplayNameStatus(String phoneNumberId) {
            return client.requestType("GET", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/display-name", null, null, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> updateDisplayName(String phoneNumberId, UpdateDisplayNameRequest body) {
            return client.requestType("POST", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/display-name", null, body, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> getBusinessProfile(String phoneNumberId) {
            return client.requestType("GET", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/profile", null, null, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> updateBusinessProfile(String phoneNumberId, Map<String, Object> body) {
            return client.requestType("POST", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/profile", null, body, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> listQrCodes(String phoneNumberId) {
            return client.requestType("GET", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/qr-codes", null, null, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> createQrCode(String phoneNumberId, Map<String, Object> body) {
            return client.requestType("POST", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/qr-codes", null, body, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> deleteQrCode(String phoneNumberId, String code) {
            return client.requestType("DELETE", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/qr-codes/" + PahVentureClient.encodePath(code), null, null, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> triggerCoexistenceSync(String phoneNumberId) {
            return client.requestType("POST", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/sync", null, null, new TypeReference<Map<String, Object>>() {});
        }
    }

    public static final class MessagesResource {
        private final PahVentureClient client;

        private MessagesResource(PahVentureClient client) {
            this.client = client;
        }

        public SendMessageResponse send(String phoneNumberId, SendMessageRequest body) {
            return client.request("POST", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/messages", null, body, SendMessageResponse.class);
        }

        public SendStickerComboResponse sendStickerCombo(String phoneNumberId, SendStickerComboRequest body) {
            return client.request("POST", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/messages/sticker-combo", null, body, SendStickerComboResponse.class);
        }

        public Map<String, Object> markRead(String phoneNumberId, String wamid, MarkReadRequest body) {
            return client.requestType("POST", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/messages/" + PahVentureClient.encodePath(wamid) + "/read", null, body, new TypeReference<Map<String, Object>>() {});
        }
        public SendMessageResponse sendText(String phoneNumberId, String to, String body) {
            SendMessageRequest req = new SendMessageRequest()
                    .setTo(to)
                    .setType("text")
                    .setText(new SendMessageRequestText().setBody(body));
            return send(phoneNumberId, req);
        }

        public SendMessageResponse sendTemplate(String phoneNumberId, String to, Map<String, Object> template) {
            SendMessageRequest req = new SendMessageRequest()
                    .setTo(to)
                    .setType("template")
                    .setTemplate(template);
            return send(phoneNumberId, req);
        }

        public SendMessageResponse sendSticker(String phoneNumberId, String to, MediaAttachmentRef sticker) {
            SendMessageRequest req = new SendMessageRequest()
                    .setTo(to)
                    .setType("sticker")
                    .setSticker(sticker);
            return send(phoneNumberId, req);
        }
    }

    public static final class ConversationsResource {
        private final PahVentureClient client;

        private ConversationsResource(PahVentureClient client) {
            this.client = client;
        }

        public ConversationListResponse list() {
            return client.request("GET", "/v1/conversations", null, null, ConversationListResponse.class);
        }

        public MessageListResponse listMessages(String conversationId) {
            return client.request("GET", "/v1/conversations/" + PahVentureClient.encodePath(conversationId) + "/messages", null, null, MessageListResponse.class);
        }

        public MessageSearchResponse searchMessages(String q) {
            Map<String, String> query = new LinkedHashMap<>();
            if (q != null) query.put("q", String.valueOf(q));
            return client.request("GET", "/v1/messages/search", query, null, MessageSearchResponse.class);
        }
    }

    public static final class ContactsResource {
        private final PahVentureClient client;

        private ContactsResource(PahVentureClient client) {
            this.client = client;
        }

        public ContactListResponse list() {
            return client.request("GET", "/v1/contacts", null, null, ContactListResponse.class);
        }

        public Map<String, Object> upsert(UpsertContactRequest body) {
            return client.requestType("POST", "/v1/contacts", null, body, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> blockUsers(String phoneNumberId, Map<String, Object> body) {
            return client.requestType("POST", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/block-users", null, body, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> unblockUsers(String phoneNumberId, Map<String, Object> body) {
            return client.requestType("DELETE", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/block-users", null, body, new TypeReference<Map<String, Object>>() {});
        }
    }

    public static final class MediaResource {
        private final PahVentureClient client;

        private MediaResource(PahVentureClient client) {
            this.client = client;
        }

        public MediaListResponse list() {
            return client.request("GET", "/v1/media", null, null, MediaListResponse.class);
        }

        public FinalizedMediaResponse uploadFromUrl(UploadMediaFromUrlRequest body) {
            return client.request("POST", "/v1/media/from-url", null, body, FinalizedMediaResponse.class);
        }

        public PrepareMediaUploadResponse prepareUpload(PrepareMediaUploadRequest body) {
            return client.request("POST", "/v1/media/uploads/prepare", null, body, PrepareMediaUploadResponse.class);
        }

        public FinalizedMediaResponse finalizeUpload(String uploadId) {
            return client.request("POST", "/v1/media/uploads/" + PahVentureClient.encodePath(uploadId) + "/finalize", null, null, FinalizedMediaResponse.class);
        }

        public byte[] download(String fileId) {
            return client.requestBinary("GET", "/v1/media/" + PahVentureClient.encodePath(fileId), null);
        }

        public SignedMediaUrlResponse getSignedUrl(String fileId, Long ttlSecs) {
            Map<String, String> query = new LinkedHashMap<>();
            if (ttlSecs != null) query.put("ttl_secs", String.valueOf(ttlSecs));
            return client.request("GET", "/v1/media/" + PahVentureClient.encodePath(fileId) + "/signed-url", query, null, SignedMediaUrlResponse.class);
        }
        public FinalizedMediaResponse uploadFile(
                byte[] bytes, String fileName, String mimeType, String kind, String phoneNumberId) {
            return uploadFile(bytes, fileName, mimeType, kind, phoneNumberId, "auto");
        }

        public FinalizedMediaResponse uploadFile(
                byte[] bytes, String fileName, String mimeType, String kind, String phoneNumberId, String uploadTarget) {
            String sha256Hex = PahVentureClient.sha256Hex(bytes);
            String target = (uploadTarget == null || uploadTarget.isBlank()) ? "auto" : uploadTarget;
            PrepareMediaUploadRequest req = new PrepareMediaUploadRequest()
                    .setFileName(fileName)
                    .setMimeType(mimeType)
                    .setSize((long) bytes.length)
                    .setKind(kind)
                    .setPhoneNumberId(phoneNumberId)
                    .setSha256(sha256Hex)
                    .setUploadTarget(target);
            PrepareMediaUploadResponse prepared = prepareUpload(req);
            if (prepared.getUploadUrl() == null || prepared.getUploadId() == null) {
                throw new ApiException("Missing upload_url or upload_id", 500, "invalid_upload_session", null, null);
            }
            Map<String, String> headers = new LinkedHashMap<>();
            if (prepared.getHeaders() != null) headers.putAll(prepared.getHeaders());
            boolean hasCt = headers.keySet().stream().anyMatch(k -> k.equalsIgnoreCase("content-type"));
            if (!hasCt) headers.put("Content-Type", mimeType);
            String method = prepared.getMethod() != null ? prepared.getMethod() : "PUT";
            client.uploadRaw(prepared.getUploadUrl(), method, bytes, headers);
            return finalizeUpload(prepared.getUploadId());
        }
    }

    public static final class TemplatesResource {
        private final PahVentureClient client;

        private TemplatesResource(PahVentureClient client) {
            this.client = client;
        }

        public Map<String, Object> createMediaHeaderHandle(String phoneNumberId, String fileId) {
            return client.requestType("POST", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/media/" + PahVentureClient.encodePath(fileId) + "/header-handle", null, null, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> create(String phoneNumberId, CreateTemplateRequest body) {
            return client.requestType("POST", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/templates", null, body, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> sync(String phoneNumberId) {
            return client.requestType("POST", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/templates/sync", null, null, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> delete(String phoneNumberId, String name) {
            return client.requestType("DELETE", "/v1/lines/" + PahVentureClient.encodePath(phoneNumberId) + "/templates/" + PahVentureClient.encodePath(name), null, null, new TypeReference<Map<String, Object>>() {});
        }

        public TemplateListResponse list() {
            return client.request("GET", "/v1/templates", null, null, TemplateListResponse.class);
        }
    }

    public static final class DraftsResource {
        private final PahVentureClient client;

        private DraftsResource(PahVentureClient client) {
            this.client = client;
        }

        public DraftListResponse list(String status) {
            Map<String, String> query = new LinkedHashMap<>();
            if (status != null) query.put("status", String.valueOf(status));
            return client.request("GET", "/v1/drafts", query, null, DraftListResponse.class);
        }

        public ReplyDraft create(CreateReplyDraftRequest body) {
            return client.request("POST", "/v1/drafts", null, body, ReplyDraft.class);
        }

        public Map<String, Object> approve(String draftId) {
            return client.requestType("POST", "/v1/drafts/" + PahVentureClient.encodePath(draftId) + "/approve", null, null, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> reject(String draftId) {
            return client.requestType("POST", "/v1/drafts/" + PahVentureClient.encodePath(draftId) + "/reject", null, null, new TypeReference<Map<String, Object>>() {});
        }
    }

    public static final class WebhooksResource {
        private final PahVentureClient client;

        private WebhooksResource(PahVentureClient client) {
            this.client = client;
        }

        public WebhookListResponse list() {
            return client.request("GET", "/v1/webhooks", null, null, WebhookListResponse.class);
        }

        public CreatedWebhookResponse create(CreateWebhookRequest body) {
            return client.request("POST", "/v1/webhooks", null, body, CreatedWebhookResponse.class);
        }

        public Map<String, Object> listDeliveries(String endpointId, Long limit) {
            Map<String, String> query = new LinkedHashMap<>();
            if (endpointId != null) query.put("endpoint_id", String.valueOf(endpointId));
            if (limit != null) query.put("limit", String.valueOf(limit));
            return client.requestType("GET", "/v1/webhooks/deliveries", query, null, new TypeReference<Map<String, Object>>() {});
        }

        public WebhookEventsCatalog listEvents() {
            return client.request("GET", "/v1/webhooks/events", null, null, WebhookEventsCatalog.class);
        }

        public WebhookEndpoint update(String endpointId, UpdateWebhookRequest body) {
            return client.request("PATCH", "/v1/webhooks/" + PahVentureClient.encodePath(endpointId), null, body, WebhookEndpoint.class);
        }

        public Map<String, Object> delete(String endpointId) {
            return client.requestType("DELETE", "/v1/webhooks/" + PahVentureClient.encodePath(endpointId), null, null, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> rotateSecret(String endpointId) {
            return client.requestType("POST", "/v1/webhooks/" + PahVentureClient.encodePath(endpointId) + "/rotate-secret", null, null, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> test(String endpointId) {
            return client.requestType("POST", "/v1/webhooks/" + PahVentureClient.encodePath(endpointId) + "/test", null, null, new TypeReference<Map<String, Object>>() {});
        }
        public boolean verifySignature(byte[] payload, Map<String, String> headers, String secret, String format) {
            return WebhookVerifier.verify(payload, headers, secret, format);
        }

        public boolean verifySignature(
                byte[] payload,
                Map<String, String> headers,
                String secret,
                String format,
                String signatureHeader,
                long toleranceSeconds,
                long nowSeconds) {
            return WebhookVerifier.verify(payload, headers, secret, format, signatureHeader, toleranceSeconds, nowSeconds);
        }
    }

    public static final class OnboardingResource {
        private final PahVentureClient client;

        private OnboardingResource(PahVentureClient client) {
            this.client = client;
        }

        public Map<String, Object> listConnectSessions() {
            return client.requestType("GET", "/v1/onboarding/connect-sessions", null, null, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> createConnectSession(CreateSaasConnectSessionRequest body) {
            return client.requestType("POST", "/v1/onboarding/connect-sessions", null, body, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> revokeConnectSession(String sessionId) {
            return client.requestType("DELETE", "/v1/onboarding/connect-sessions/" + PahVentureClient.encodePath(sessionId), null, null, new TypeReference<Map<String, Object>>() {});
        }

        public OnboardingLinkResponse createLink(OnboardingLinkRequest body) {
            return client.request("POST", "/v1/onboarding/link", null, body, OnboardingLinkResponse.class);
        }
    }

    public static final class SupportResource {
        private final PahVentureClient client;

        private SupportResource(PahVentureClient client) {
            this.client = client;
        }

        public SupportTicketListResponse listTickets(String status, Long limit) {
            Map<String, String> query = new LinkedHashMap<>();
            if (status != null) query.put("status", String.valueOf(status));
            if (limit != null) query.put("limit", String.valueOf(limit));
            return client.request("GET", "/v1/support/tickets", query, null, SupportTicketListResponse.class);
        }

        public SupportTicket createTicket(CreateSupportTicketRequest body) {
            return client.request("POST", "/v1/support/tickets", null, body, SupportTicket.class);
        }

        public Map<String, Object> getTicket(String ticketId) {
            return client.requestType("GET", "/v1/support/tickets/" + PahVentureClient.encodePath(ticketId), null, null, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> closeTicket(String ticketId, CloseSupportTicketRequest body) {
            return client.requestType("POST", "/v1/support/tickets/" + PahVentureClient.encodePath(ticketId) + "/close", null, body, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> addComment(String ticketId, AddSupportCommentRequest body) {
            return client.requestType("POST", "/v1/support/tickets/" + PahVentureClient.encodePath(ticketId) + "/comments", null, body, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> reopenTicket(String ticketId) {
            return client.requestType("POST", "/v1/support/tickets/" + PahVentureClient.encodePath(ticketId) + "/reopen", null, null, new TypeReference<Map<String, Object>>() {});
        }
    }

    public static final class WorkspaceResource {
        private final PahVentureClient client;

        private WorkspaceResource(PahVentureClient client) {
            this.client = client;
        }

        public HealthResponse getHealth() {
            return client.request("GET", "/health", null, null, HealthResponse.class);
        }

        public Map<String, Object> listApiKeys() {
            return client.requestType("GET", "/v1/api-keys", null, null, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> createApiKey(CreateApiKeyRequest body) {
            return client.requestType("POST", "/v1/api-keys", null, body, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> revokeApiKey(String keyId) {
            return client.requestType("DELETE", "/v1/api-keys/" + PahVentureClient.encodePath(keyId), null, null, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> createBillingCheckout(BillingCheckoutRequest body) {
            return client.requestType("POST", "/v1/billing/checkout", null, body, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> toggleBillingOverages(ToggleOveragesRequest body) {
            return client.requestType("POST", "/v1/billing/overages", null, body, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> createBillingPortalSession() {
            return client.requestType("POST", "/v1/billing/portal", null, null, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> getBillingWallet() {
            return client.requestType("GET", "/v1/billing/wallet", null, null, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> checkCompatibility(CompatibilityCheckRequest body) {
            return client.requestType("POST", "/v1/compatibility/check", null, body, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> getCurrentIdentity() {
            return client.requestType("GET", "/v1/me", null, null, new TypeReference<Map<String, Object>>() {});
        }

        public StateEventsResponse getStateEvents(Long sinceSeq, Long limit, String lineId) {
            Map<String, String> query = new LinkedHashMap<>();
            if (sinceSeq != null) query.put("since_seq", String.valueOf(sinceSeq));
            if (limit != null) query.put("limit", String.valueOf(limit));
            if (lineId != null) query.put("line_id", String.valueOf(lineId));
            return client.request("GET", "/v1/state/events", query, null, StateEventsResponse.class);
        }

        public Map<String, Object> getStateSummary() {
            return client.requestType("GET", "/v1/state/summary", null, null, new TypeReference<Map<String, Object>>() {});
        }

        public Map<String, Object> getAccountUsage() {
            return client.requestType("GET", "/v1/usage", null, null, new TypeReference<Map<String, Object>>() {});
        }
    }
}
