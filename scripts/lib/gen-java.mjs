import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';

function writeText(root, relPath, content) {
  const full = join(root, relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content, 'utf8');
}

const JAVA_RESERVED = new Set(['class', 'default', 'package', 'public', 'private', 'static', 'final', 'void', 'return', 'import', 'new', 'switch', 'case', 'int', 'long', 'boolean', 'double', 'interface']);

function javaIdent(camel) {
  return JAVA_RESERVED.has(camel) ? `${camel}Value` : camel;
}

function javaType(t) {
  if (!t) return 'Object';
  switch (t.kind) {
    case 'string':
      return 'String';
    case 'integer':
      return 'Long';
    case 'number':
      return 'Double';
    case 'boolean':
      return 'Boolean';
    case 'ref':
      return t.name;
    case 'array':
      return `List<${javaType(t.itemType)}>`;
    case 'map':
      return `Map<String, ${javaType(t.valueType)}>`;
    case 'binary':
      return 'byte[]';
    default:
      return 'Object';
  }
}

function renderPom(ir) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <groupId>com.pahventure</groupId>
    <artifactId>messaging-sdk</artifactId>
    <version>${ir.version}</version>
    <packaging>jar</packaging>

    <name>Pah Venture Messaging Java SDK</name>
    <description>Official Java 17+ SDK generated from the Pah Venture Messaging OpenAPI 3.1 specification.</description>
    <url>https://messaging.pahventure.com/en/developers/</url>

    <properties>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        <maven.compiler.source>17</maven.compiler.source>
        <maven.compiler.target>17</maven.compiler.target>
        <jackson.version>2.23.1</jackson.version>
        <junit.version>5.11.3</junit.version>
    </properties>

    <dependencies>
        <dependency>
            <groupId>com.fasterxml.jackson.core</groupId>
            <artifactId>jackson-databind</artifactId>
            <version>\${jackson.version}</version>
        </dependency>
        <dependency>
            <groupId>org.junit.jupiter</groupId>
            <artifactId>junit-jupiter</artifactId>
            <version>\${junit.version}</version>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-surefire-plugin</artifactId>
                <version>3.5.2</version>
            </plugin>
        </plugins>
    </build>
</project>
`;
}

function renderModel(model) {
  const fields = [];
  const methods = [];

  for (const prop of model.properties) {
    const fieldName = javaIdent(prop.camelName);
    const jType = javaType(prop.type);
    fields.push(`    @JsonProperty(${JSON.stringify(prop.name)})\n    private ${jType} ${fieldName};`);
    methods.push(`    public ${jType} get${prop.pascalName}() {\n        return this.${fieldName};\n    }`);
    methods.push(`    public ${model.name} set${prop.pascalName}(${jType} ${fieldName}) {\n        this.${fieldName} = ${fieldName};\n        return this;\n    }`);
  }

  return `// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ${model.name} {
${fields.join('\n\n')}

${methods.join('\n\n')}
}
`;
}

function renderApiException() {
  return `// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging;

public class ApiException extends RuntimeException {
    private final int status;
    private final String code;
    private final String requestId;
    private final String rawBody;

    public ApiException(String message, int status, String code, String requestId, String rawBody) {
        super(message);
        this.status = status;
        this.code = code;
        this.requestId = requestId;
        this.rawBody = rawBody;
    }

    public int getStatus() {
        return status;
    }

    public String getCode() {
        return code;
    }

    public String getRequestId() {
        return requestId;
    }

    public String getRawBody() {
        return rawBody;
    }
}
`;
}

function renderWebhookVerifier() {
  return `// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

public final class WebhookVerifier {
    private WebhookVerifier() {}

    public static boolean verify(byte[] payload, Map<String, String> headers, String secret, String format) {
        return verify(payload, headers, secret, format, null, 300L, Instant.now().getEpochSecond());
    }

    public static boolean verify(
            byte[] payload,
            Map<String, String> headers,
            String secret,
            String format,
            String signatureHeader,
            long toleranceSeconds,
            long nowSeconds) {
        String fmt = (format == null || format.isBlank()) ? "pvm" : format;
        long tol = toleranceSeconds > 0 ? toleranceSeconds : 300L;

        if ("pvm".equals(fmt) || "stripe".equals(fmt)) {
            String defaultHdr = "stripe".equals(fmt) ? "stripe-signature" : "x-pvm-signature-256";
            String headerVal = signatureHeader != null ? getHeader(headers, signatureHeader) : null;
            if (headerVal == null) headerVal = getHeader(headers, defaultHdr);
            if (headerVal == null && "pvm".equals(fmt)) headerVal = getHeader(headers, "x-pah-signature-256");
            if (headerVal == null) return false;

            Long ts = null;
            List<String> sigs = new ArrayList<>();
            for (String part : headerVal.split(",")) {
                int idx = part.indexOf('=');
                if (idx <= 0) continue;
                String k = part.substring(0, idx).trim();
                String v = part.substring(idx + 1).trim();
                if ("t".equals(k)) {
                    try {
                        ts = Long.parseLong(v);
                    } catch (NumberFormatException ignored) {
                        return false;
                    }
                } else if ("v1".equals(k) && !v.isEmpty()) {
                    sigs.add(v);
                }
            }
            if (ts == null || sigs.isEmpty() || Math.abs(nowSeconds - ts) > tol) return false;
            byte[] prefix = (ts + ".").getBytes(StandardCharsets.UTF_8);
            byte[] expected = hex(hmacSha256(secret.getBytes(StandardCharsets.UTF_8), concat(prefix, payload)))
                    .getBytes(StandardCharsets.UTF_8);
            for (String cand : sigs) {
                if (MessageDigest.isEqual(cand.getBytes(StandardCharsets.UTF_8), expected)) return true;
            }
            return false;
        }

        if ("standard_webhooks".equals(fmt)) {
            String whId = getHeader(headers, "webhook-id");
            String whTs = getHeader(headers, "webhook-timestamp");
            String whSig = signatureHeader != null ? getHeader(headers, signatureHeader) : getHeader(headers, "webhook-signature");
            if (whId == null || whTs == null || whSig == null) return false;
            long ts;
            try {
                ts = Long.parseLong(whTs.trim());
            } catch (NumberFormatException ignored) {
                return false;
            }
            if (Math.abs(nowSeconds - ts) > tol) return false;
            byte[] key = decodeStandardSecret(secret);
            byte[] prefix = (whId + "." + ts + ".").getBytes(StandardCharsets.UTF_8);
            String expected = "v1," + Base64.getEncoder().encodeToString(hmacSha256(key, concat(prefix, payload)));
            for (String cand : whSig.trim().split("\\\\s+")) {
                if (MessageDigest.isEqual(cand.getBytes(StandardCharsets.UTF_8), expected.getBytes(StandardCharsets.UTF_8))) {
                    return true;
                }
            }
            return false;
        }

        if ("github".equals(fmt)) {
            String headerVal = signatureHeader != null ? getHeader(headers, signatureHeader) : getHeader(headers, "x-hub-signature-256");
            if (headerVal == null) return false;
            String expected = "sha256=" + hex(hmacSha256(secret.getBytes(StandardCharsets.UTF_8), payload));
            return MessageDigest.isEqual(headerVal.trim().getBytes(StandardCharsets.UTF_8), expected.getBytes(StandardCharsets.UTF_8));
        }

        if ("bearer".equals(fmt)) {
            String auth = getHeader(headers, "authorization");
            if (auth == null) return false;
            String trimmed = secret.trim();
            if (trimmed.length() > 7 && trimmed.substring(0, 7).equalsIgnoreCase("bearer ")) {
                trimmed = trimmed.substring(7).trim();
            }
            String expected = "Bearer " + trimmed;
            return MessageDigest.isEqual(auth.trim().getBytes(StandardCharsets.UTF_8), expected.getBytes(StandardCharsets.UTF_8));
        }

        return false;
    }

    private static String getHeader(Map<String, String> headers, String name) {
        if (headers == null || name == null) return null;
        for (Map.Entry<String, String> e : headers.entrySet()) {
            if (e.getKey() != null && e.getKey().equalsIgnoreCase(name)) return e.getValue();
        }
        return null;
    }

    private static byte[] decodeStandardSecret(String secret) {
        String trimmed = secret.trim();
        if (trimmed.startsWith("whsec_")) {
            String raw = trimmed.substring(6);
            if (!raw.isEmpty()) {
                if (raw.length() % 4 == 0) {
                    try {
                        byte[] decoded = Base64.getDecoder().decode(raw);
                        if (decoded.length > 0 && Base64.getEncoder().encodeToString(decoded).equals(raw)) {
                            return decoded;
                        }
                    } catch (IllegalArgumentException ignored) {}
                }
                if (raw.indexOf('=') < 0 && raw.length() % 4 != 1) {
                    try {
                        byte[] decoded = Base64.getDecoder().decode(raw);
                        if (decoded.length > 0 && Base64.getEncoder().withoutPadding().encodeToString(decoded).equals(raw)) {
                            return decoded;
                        }
                    } catch (IllegalArgumentException ignored) {}
                    try {
                        byte[] decoded = Base64.getUrlDecoder().decode(raw);
                        if (decoded.length > 0 && Base64.getUrlEncoder().withoutPadding().encodeToString(decoded).equals(raw)) {
                            return decoded;
                        }
                    } catch (IllegalArgumentException ignored) {}
                }
            }
        }
        return trimmed.getBytes(StandardCharsets.UTF_8);
    }

    private static byte[] hmacSha256(byte[] key, byte[] data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key, "HmacSHA256"));
            return mac.doFinal(data);
        } catch (Exception e) {
            throw new IllegalStateException("HMAC-SHA256 unavailable", e);
        }
    }

    private static byte[] concat(byte[] a, byte[] b) {
        byte[] out = new byte[a.length + b.length];
        System.arraycopy(a, 0, out, 0, a.length);
        System.arraycopy(b, 0, out, a.length, b.length);
        return out;
    }

    private static String hex(byte[] bytes) {
        StringBuilder sb = new StringBuilder(bytes.length * 2);
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }
}
`;
}

function renderJavaOp(op) {
  const args = [];
  for (const p of op.pathParams) {
    args.push(`${javaType(p.type)} ${javaIdent(p.camelName)}`);
  }
  if (op.hasBody) {
    args.push(`${javaType(op.bodyType)} body`);
  }
  for (const q of op.queryParams) {
    args.push(`${javaType(q.type)} ${javaIdent(q.camelName)}`);
  }

  let pathExpr = JSON.stringify(op.path);
  if (op.pathParams.length > 0) {
    const parts = op.path.split(/(\{[^}]+\})/).filter(Boolean);
    pathExpr = parts
      .map((seg) => {
        const m = seg.match(/^\{(.+)\}$/);
        if (!m) return JSON.stringify(seg);
        const param = op.pathParams.find((p) => p.name === m[1]);
        return `PahVentureClient.encodePath(${javaIdent(param.camelName)})`;
      })
      .join(' + ');
  }

  const queryLines = [];
  if (op.queryParams.length > 0) {
    queryLines.push('            Map<String, String> query = new LinkedHashMap<>();');
    for (const q of op.queryParams) {
      const id = javaIdent(q.camelName);
      queryLines.push(`            if (${id} != null) query.put(${JSON.stringify(q.name)}, String.valueOf(${id}));`);
    }
  }
  const qArg = op.queryParams.length > 0 ? 'query' : 'null';
  const bodyArg = op.hasBody ? 'body' : 'null';

  if (op.isBinaryResponse) {
    return `        public byte[] ${op.methodCamel}(${args.join(', ')}) {
${queryLines.join('\n')}${queryLines.length ? '\n' : ''}            return client.requestBinary(${JSON.stringify(op.httpMethod)}, ${pathExpr}, ${qArg});
        }`;
  }

  const retType = javaType(op.responseType);
  const typeRef = op.responseType.kind === 'ref'
    ? `${op.responseType.name}.class`
    : `new TypeReference<${retType}>() {}`;
  const reqMethod = op.responseType.kind === 'ref' ? 'request' : 'requestType';

  return `        public ${retType} ${op.methodCamel}(${args.join(', ')}) {
${queryLines.join('\n')}${queryLines.length ? '\n' : ''}            return client.${reqMethod}(${JSON.stringify(op.httpMethod)}, ${pathExpr}, ${qArg}, ${bodyArg}, ${typeRef});
        }`;
}

function renderJavaExtras(tag) {
  if (tag === 'Messages') {
    return `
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
        }`;
  }
  if (tag === 'Media') {
    return `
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
        }`;
  }
  if (tag === 'Webhooks') {
    return `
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
        }`;
  }
  return '';
}

function renderClient(ir) {
  const resourceClasses = ir.resources
    .map((res) => {
      const ops = res.operations.map(renderJavaOp).join('\n\n');
      const extras = renderJavaExtras(res.tag);
      return `    public static final class ${res.pascalName}Resource {
        private final PahVentureClient client;

        private ${res.pascalName}Resource(PahVentureClient client) {
            this.client = client;
        }

${ops}${extras}
    }`;
    })
    .join('\n\n');

  const fields = ir.resources.map((r) => `    private final ${r.pascalName}Resource ${r.propName};`).join('\n');
  const inits = ir.resources.map((r) => `        this.${r.propName} = new ${r.pascalName}Resource(this);`).join('\n');
  const getters = ir.resources
    .map((r) => `    public ${r.pascalName}Resource ${r.propName}() { return this.${r.propName}; }`)
    .join('\n');

  return `// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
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
    public static final String DEFAULT_BASE_URL = ${JSON.stringify(ir.baseUrl)};
    private static final Set<String> RESTRICTED_UPLOAD_HEADERS = Set.of(
            "content-length", "host", "connection", "date", "expect", "upgrade");

    private final String apiKey;
    private final String baseUrl;
    private final Duration timeout;
    private final HttpClient httpClient;
    private final ObjectMapper mapper;

${fields}

    private PahVentureClient(Builder builder) {
        this.apiKey = builder.apiKey;
        this.baseUrl = builder.baseUrl.replaceAll("/+$", "");
        this.timeout = builder.timeout;
        this.httpClient = builder.httpClient != null
                ? builder.httpClient
                : HttpClient.newBuilder().connectTimeout(this.timeout).build();
        this.mapper = new ObjectMapper();
${inits}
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

${getters}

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
                    .header("User-Agent", "pahventure-messaging-java/${ir.version}");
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

${resourceClasses}
}
`;
}

function renderTest() {
  return `package com.pahventure.messaging;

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
            byte[] resp = "{\\"message_id\\":\\"msg_j1\\",\\"wamid\\":\\"wamid.java\\",\\"cursor_seq\\":3}".getBytes(StandardCharsets.UTF_8);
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
            String json = "{\\"upload_id\\":\\"upl_j1\\",\\"method\\":\\"PUT\\",\\"upload_url\\":\\"http://127.0.0.1:"
                    + port + "/put/upl_j1\\",\\"headers\\":{\\"Content-Type\\":\\"image/webp\\",\\"Content-Length\\":\\"8\\",\\"Host\\":\\"127.0.0.1\\"}}";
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
            byte[] resp = "{\\"ok\\":true,\\"file_id\\":\\"fil_j1\\",\\"upload_id\\":\\"upl_j1\\"}".getBytes(StandardCharsets.UTF_8);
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
            assertTrue(prepareBody.get().contains("\\"upload_target\\":\\"direct\\""));
        } finally {
            server.stop(0);
        }
    }

    @Test
    void verifiesWebhookSignatures() throws Exception {
        byte[] payload = "{\\"event\\":\\"message.inbound\\"}".getBytes(StandardCharsets.UTF_8);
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
`;
}

function renderReadme(ir) {
  return `# Pah Venture Messaging — Java SDK

Official Java 17+ client generated from the [Pah Venture Messaging OpenAPI 3.1 specification](${ir.baseUrl}/v1/openapi.json).

- Uses Java's built-in \`java.net.http.HttpClient\` + Jackson JSON mapping
- Fluent POJO models for all REST resources
- Built-in 3-step media uploader (\`client.media().uploadFile(...)\`) with SHA-256 verification
- Constant-time \`WebhookVerifier.verify(...)\` for all 5 signature formats (\`pvm\`, \`stripe\`, \`standard_webhooks\`, \`github\`, \`bearer\`)

## Build & Install Locally

\`\`\`bash
git clone https://github.com/PahVenture/messaging-sdks.git
cd messaging-sdks/java
mvn install
\`\`\`

Add the Maven dependency:

\`\`\`xml
<dependency>
    <groupId>com.pahventure</groupId>
    <artifactId>messaging-sdk</artifactId>
    <version>${ir.version}</version>
</dependency>
\`\`\`

## Quickstart

\`\`\`java
import com.pahventure.messaging.PahVentureClient;
import com.pahventure.messaging.model.LineListResponse;
import com.pahventure.messaging.model.SendMessageResponse;

PahVentureClient client = PahVentureClient.builder(System.getenv("PVM_API_KEY")).build();

LineListResponse lines = client.lines().list();
String phoneNumberId = lines.getLines().get(0).getPhoneNumberId();

SendMessageResponse sent = client.messages()
        .sendText(phoneNumberId, "573001234567", "Hello from Java!");
System.out.println("Sent WAMID: " + sent.getWamid());
\`\`\`

## Resources Included

${ir.resources.map((r) => `- \`client.${r.propName}()\` — ${r.operations.map((o) => `\`${o.methodCamel}()\``).join(', ')}`).join('\n')}

## Documentation

Full Developer Docs: ${ir.baseUrl}/en/developers/
`;
}

export function generateJavaSdk(ir, outDir) {
  const dir = join(outDir, 'java');
  const pkgRoot = 'src/main/java/com/pahventure/messaging';
  writeText(dir, 'pom.xml', renderPom(ir));
  writeText(dir, `${pkgRoot}/ApiException.java`, renderApiException());
  writeText(dir, `${pkgRoot}/WebhookVerifier.java`, renderWebhookVerifier());
  for (const model of ir.models) {
    writeText(dir, `${pkgRoot}/model/${model.name}.java`, renderModel(model));
  }
  writeText(dir, `${pkgRoot}/PahVentureClient.java`, renderClient(ir));
  writeText(dir, 'src/test/java/com/pahventure/messaging/PahVentureClientTest.java', renderTest());
  writeText(dir, 'README.md', renderReadme(ir));
  return { language: 'java', dir };
}
