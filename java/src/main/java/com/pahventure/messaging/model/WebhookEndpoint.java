// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class WebhookEndpoint {
    @JsonProperty("created_at")
    private Long createdAt;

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

    @JsonProperty("target_url")
    private String targetUrl;

    public Long getCreatedAt() {
        return this.createdAt;
    }

    public WebhookEndpoint setCreatedAt(Long createdAt) {
        this.createdAt = createdAt;
        return this;
    }

    public Boolean getEnabled() {
        return this.enabled;
    }

    public WebhookEndpoint setEnabled(Boolean enabled) {
        this.enabled = enabled;
        return this;
    }

    public String getEndpointId() {
        return this.endpointId;
    }

    public WebhookEndpoint setEndpointId(String endpointId) {
        this.endpointId = endpointId;
        return this;
    }

    public List<String> getEvents() {
        return this.events;
    }

    public WebhookEndpoint setEvents(List<String> events) {
        this.events = events;
        return this;
    }

    public List<String> getLineIds() {
        return this.lineIds;
    }

    public WebhookEndpoint setLineIds(List<String> lineIds) {
        this.lineIds = lineIds;
        return this;
    }

    public String getName() {
        return this.name;
    }

    public WebhookEndpoint setName(String name) {
        this.name = name;
        return this;
    }

    public String getSignatureFormat() {
        return this.signatureFormat;
    }

    public WebhookEndpoint setSignatureFormat(String signatureFormat) {
        this.signatureFormat = signatureFormat;
        return this;
    }

    public String getSignatureHeader() {
        return this.signatureHeader;
    }

    public WebhookEndpoint setSignatureHeader(String signatureHeader) {
        this.signatureHeader = signatureHeader;
        return this;
    }

    public String getTargetUrl() {
        return this.targetUrl;
    }

    public WebhookEndpoint setTargetUrl(String targetUrl) {
        this.targetUrl = targetUrl;
        return this;
    }
}
