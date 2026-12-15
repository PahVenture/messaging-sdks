// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class MarkReadRequest {
    @JsonProperty("typing_indicator")
    private Boolean typingIndicator;

    public Boolean getTypingIndicator() {
        return this.typingIndicator;
    }

    public MarkReadRequest setTypingIndicator(Boolean typingIndicator) {
        this.typingIndicator = typingIndicator;
        return this;
    }
}
