// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class UpdateWebhookRequest {
    @JsonProperty("enabled")
    private Boolean enabled;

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

    public Boolean getEnabled() {
        return this.enabled;
    }

    public UpdateWebhookRequest setEnabled(Boolean enabled) {
        this.enabled = enabled;
        return this;
    }

    public List<String> getEvents() {
        return this.events;
    }

    public UpdateWebhookRequest setEvents(List<String> events) {
        this.events = events;
        return this;
    }

    public List<String> getLineIds() {
        return this.lineIds;
    }

    public UpdateWebhookRequest setLineIds(List<String> lineIds) {
        this.lineIds = lineIds;
        return this;
    }

    public String getName() {
        return this.name;
    }

    public UpdateWebhookRequest setName(String name) {
        this.name = name;
        return this;
    }

    public String getSignatureFormat() {
        return this.signatureFormat;
    }

    public UpdateWebhookRequest setSignatureFormat(String signatureFormat) {
        this.signatureFormat = signatureFormat;
        return this;
    }

    public String getSignatureHeader() {
        return this.signatureHeader;
    }

    public UpdateWebhookRequest setSignatureHeader(String signatureHeader) {
        this.signatureHeader = signatureHeader;
        return this;
    }

    public String getSigningSecret() {
        return this.signingSecret;
    }

    public UpdateWebhookRequest setSigningSecret(String signingSecret) {
        this.signingSecret = signingSecret;
        return this;
    }

    public String getTargetUrl() {
        return this.targetUrl;
    }

    public UpdateWebhookRequest setTargetUrl(String targetUrl) {
        this.targetUrl = targetUrl;
        return this;
    }
}
