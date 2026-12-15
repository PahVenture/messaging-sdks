// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CompatibilityCheckRequest {
    @JsonProperty("ai_client")
    private String aiClient;

    @JsonProperty("country_code")
    private String countryCode;

    @JsonProperty("monthly_messages_est")
    private Long monthlyMessagesEst;

    @JsonProperty("needs_groups")
    private Boolean needsGroups;

    @JsonProperty("use_case")
    private String useCase;

    @JsonProperty("whatsapp_app_type")
    private String whatsappAppType;

    @JsonProperty("whatsapp_version_ok")
    private Boolean whatsappVersionOk;

    public String getAiClient() {
        return this.aiClient;
    }

    public CompatibilityCheckRequest setAiClient(String aiClient) {
        this.aiClient = aiClient;
        return this;
    }

    public String getCountryCode() {
        return this.countryCode;
    }

    public CompatibilityCheckRequest setCountryCode(String countryCode) {
        this.countryCode = countryCode;
        return this;
    }

    public Long getMonthlyMessagesEst() {
        return this.monthlyMessagesEst;
    }

    public CompatibilityCheckRequest setMonthlyMessagesEst(Long monthlyMessagesEst) {
        this.monthlyMessagesEst = monthlyMessagesEst;
        return this;
    }

    public Boolean getNeedsGroups() {
        return this.needsGroups;
    }

    public CompatibilityCheckRequest setNeedsGroups(Boolean needsGroups) {
        this.needsGroups = needsGroups;
        return this;
    }

    public String getUseCase() {
        return this.useCase;
    }

    public CompatibilityCheckRequest setUseCase(String useCase) {
        this.useCase = useCase;
        return this;
    }

    public String getWhatsappAppType() {
        return this.whatsappAppType;
    }

    public CompatibilityCheckRequest setWhatsappAppType(String whatsappAppType) {
        this.whatsappAppType = whatsappAppType;
        return this;
    }

    public Boolean getWhatsappVersionOk() {
        return this.whatsappVersionOk;
    }

    public CompatibilityCheckRequest setWhatsappVersionOk(Boolean whatsappVersionOk) {
        this.whatsappVersionOk = whatsappVersionOk;
        return this;
    }
}
