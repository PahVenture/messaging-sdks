// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CreatedWebhookResponse {
    @JsonProperty("created_at")
    private Long createdAt;

    @JsonProperty("effective_signature_header")
    private String effectiveSignatureHeader;

    @JsonProperty("enabled")
    private Boolean enabled;

    @JsonProperty("endpoint_id")
    private String endpointId;

    @JsonProperty("events")
    private List<String> events;

    @JsonProperty("line_ids")
    private List<String> lineIds;

    @JsonProperty("name")
    private String name;

    @JsonProperty("signature_format")
    private String signatureFormat;

    @JsonProperty("signature_header")
    private String signatureHeader;

    @JsonProperty("signing_secret")
    private String signingSecret;

    @JsonProperty("target_url")
    private String targetUrl;

    public Long getCreatedAt() {
        return this.createdAt;
    }

    public CreatedWebhookResponse setCreatedAt(Long createdAt) {
        this.createdAt = createdAt;
        return this;
    }

    public String getEffectiveSignatureHeader() {
        return this.effectiveSignatureHeader;
    }

    public CreatedWebhookResponse setEffectiveSignatureHeader(String effectiveSignatureHeader) {
        this.effectiveSignatureHeader = effectiveSignatureHeader;
        return this;
    }

    public Boolean getEnabled() {
        return this.enabled;
    }

    public CreatedWebhookResponse setEnabled(Boolean enabled) {
        this.enabled = enabled;
        return this;
    }

    public String getEndpointId() {
        return this.endpointId;
    }

    public CreatedWebhookResponse setEndpointId(String endpointId) {
        this.endpointId = endpointId;
        return this;
    }

    public List<String> getEvents() {
        return this.events;
    }

    public CreatedWebhookResponse setEvents(List<String> events) {
        this.events = events;
        return this;
    }

    public List<String> getLineIds() {
        return this.lineIds;
    }

    public CreatedWebhookResponse setLineIds(List<String> lineIds) {
        this.lineIds = lineIds;
        return this;
    }

    public String getName() {
        return this.name;
    }

    public CreatedWebhookResponse setName(String name) {
        this.name = name;
        return this;
    }

    public String getSignatureFormat() {
        return this.signatureFormat;
    }

    public CreatedWebhookResponse setSignatureFormat(String signatureFormat) {
        this.signatureFormat = signatureFormat;
        return this;
    }

    public String getSignatureHeader() {
        return this.signatureHeader;
    }

    public CreatedWebhookResponse setSignatureHeader(String signatureHeader) {
        this.signatureHeader = signatureHeader;
        return this;
    }

    public String getSigningSecret() {
        return this.signingSecret;
    }

    public CreatedWebhookResponse setSigningSecret(String signingSecret) {
        this.signingSecret = signingSecret;
        return this;
    }

    public String getTargetUrl() {
        return this.targetUrl;
    }

    public CreatedWebhookResponse setTargetUrl(String targetUrl) {
        this.targetUrl = targetUrl;
        return this;
    }
}
