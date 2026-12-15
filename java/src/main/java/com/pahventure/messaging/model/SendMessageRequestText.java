// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class SendMessageRequestText {
    @JsonProperty("body")
    private String body;

    @JsonProperty("preview_url")
    private Boolean previewUrl;

    public String getBody() {
        return this.body;
    }

    public SendMessageRequestText setBody(String body) {
        this.body = body;
        return this;
    }

    public Boolean getPreviewUrl() {
        return this.previewUrl;
    }

    public SendMessageRequestText setPreviewUrl(Boolean previewUrl) {
        this.previewUrl = previewUrl;
        return this;
    }
}
