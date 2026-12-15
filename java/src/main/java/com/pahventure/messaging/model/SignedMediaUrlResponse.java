// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class SignedMediaUrlResponse {
    @JsonProperty("direct_signed_url")
    private String directSignedUrl;

    @JsonProperty("expires_at")
    private Long expiresAt;

    @JsonProperty("file_id")
    private String fileId;

    @JsonProperty("signed_url")
    private String signedUrl;

    public String getDirectSignedUrl() {
        return this.directSignedUrl;
    }

    public SignedMediaUrlResponse setDirectSignedUrl(String directSignedUrl) {
        this.directSignedUrl = directSignedUrl;
        return this;
    }

    public Long getExpiresAt() {
        return this.expiresAt;
    }

    public SignedMediaUrlResponse setExpiresAt(Long expiresAt) {
        this.expiresAt = expiresAt;
        return this;
    }

    public String getFileId() {
        return this.fileId;
    }

    public SignedMediaUrlResponse setFileId(String fileId) {
        this.fileId = fileId;
        return this;
    }

    public String getSignedUrl() {
        return this.signedUrl;
    }

    public SignedMediaUrlResponse setSignedUrl(String signedUrl) {
        this.signedUrl = signedUrl;
        return this;
    }
}
