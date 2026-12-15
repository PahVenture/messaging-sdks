// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class OnboardingLinkRequest {
    @JsonProperty("mode")
    private String mode;

    @JsonProperty("ttl_secs")
    private Long ttlSecs;

    public String getMode() {
        return this.mode;
    }

    public OnboardingLinkRequest setMode(String mode) {
        this.mode = mode;
        return this;
    }

    public Long getTtlSecs() {
        return this.ttlSecs;
    }

    public OnboardingLinkRequest setTtlSecs(Long ttlSecs) {
        this.ttlSecs = ttlSecs;
        return this;
    }
}
