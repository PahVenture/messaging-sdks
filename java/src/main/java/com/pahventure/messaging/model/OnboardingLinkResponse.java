// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class OnboardingLinkResponse {
    @JsonProperty("expires_at")
    private Long expiresAt;

    @JsonProperty("lines_connected")
    private Long linesConnected;

    @JsonProperty("onboarding_url")
    private String onboardingUrl;

    @JsonProperty("plan_active")
    private Boolean planActive;

    public Long getExpiresAt() {
        return this.expiresAt;
    }

    public OnboardingLinkResponse setExpiresAt(Long expiresAt) {
        this.expiresAt = expiresAt;
        return this;
    }

    public Long getLinesConnected() {
        return this.linesConnected;
    }

    public OnboardingLinkResponse setLinesConnected(Long linesConnected) {
        this.linesConnected = linesConnected;
        return this;
    }

    public String getOnboardingUrl() {
        return this.onboardingUrl;
    }

    public OnboardingLinkResponse setOnboardingUrl(String onboardingUrl) {
        this.onboardingUrl = onboardingUrl;
        return this;
    }

    public Boolean getPlanActive() {
        return this.planActive;
    }

    public OnboardingLinkResponse setPlanActive(Boolean planActive) {
        this.planActive = planActive;
        return this;
    }
}
