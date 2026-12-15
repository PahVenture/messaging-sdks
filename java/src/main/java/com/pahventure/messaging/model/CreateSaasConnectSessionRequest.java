// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CreateSaasConnectSessionRequest {
    @JsonProperty("customer_name")
    private String customerName;

    @JsonProperty("expires_in_hours")
    private Long expiresInHours;

    @JsonProperty("external_ref")
    private String externalRef;

    @JsonProperty("mode")
    private String mode;

    @JsonProperty("redirect_url")
    private String redirectUrl;

    @JsonProperty("webhook_url")
    private String webhookUrl;

    public String getCustomerName() {
        return this.customerName;
    }

    public CreateSaasConnectSessionRequest setCustomerName(String customerName) {
        this.customerName = customerName;
        return this;
    }

    public Long getExpiresInHours() {
        return this.expiresInHours;
    }

    public CreateSaasConnectSessionRequest setExpiresInHours(Long expiresInHours) {
        this.expiresInHours = expiresInHours;
        return this;
    }

    public String getExternalRef() {
        return this.externalRef;
    }

    public CreateSaasConnectSessionRequest setExternalRef(String externalRef) {
        this.externalRef = externalRef;
        return this;
    }

    public String getMode() {
        return this.mode;
    }

    public CreateSaasConnectSessionRequest setMode(String mode) {
        this.mode = mode;
        return this;
    }

    public String getRedirectUrl() {
        return this.redirectUrl;
    }

    public CreateSaasConnectSessionRequest setRedirectUrl(String redirectUrl) {
        this.redirectUrl = redirectUrl;
        return this;
    }

    public String getWebhookUrl() {
        return this.webhookUrl;
    }

    public CreateSaasConnectSessionRequest setWebhookUrl(String webhookUrl) {
        this.webhookUrl = webhookUrl;
        return this;
    }
}
