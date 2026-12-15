// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class PrepareMediaUploadResponse {
    @JsonProperty("direct_headers")
    private Map<String, String> directHeaders;

    @JsonProperty("direct_upload_url")
    private String directUploadUrl;

    @JsonProperty("expires_at")
    private Long expiresAt;

    @JsonProperty("expires_in_secs")
    private Long expiresInSecs;

    @JsonProperty("headers")
    private Map<String, String> headers;

    @JsonProperty("method")
    private String method;

    @JsonProperty("upload_id")
    private String uploadId;

    @JsonProperty("upload_target")
    private String uploadTarget;

    @JsonProperty("upload_url")
    private String uploadUrl;

    public Map<String, String> getDirectHeaders() {
        return this.directHeaders;
    }

    public PrepareMediaUploadResponse setDirectHeaders(Map<String, String> directHeaders) {
        this.directHeaders = directHeaders;
        return this;
    }

    public String getDirectUploadUrl() {
        return this.directUploadUrl;
    }

    public PrepareMediaUploadResponse setDirectUploadUrl(String directUploadUrl) {
        this.directUploadUrl = directUploadUrl;
        return this;
    }

    public Long getExpiresAt() {
        return this.expiresAt;
    }

    public PrepareMediaUploadResponse setExpiresAt(Long expiresAt) {
        this.expiresAt = expiresAt;
        return this;
    }

    public Long getExpiresInSecs() {
        return this.expiresInSecs;
    }

    public PrepareMediaUploadResponse setExpiresInSecs(Long expiresInSecs) {
        this.expiresInSecs = expiresInSecs;
        return this;
    }

    public Map<String, String> getHeaders() {
        return this.headers;
    }

    public PrepareMediaUploadResponse setHeaders(Map<String, String> headers) {
        this.headers = headers;
        return this;
    }

    public String getMethod() {
        return this.method;
    }

    public PrepareMediaUploadResponse setMethod(String method) {
        this.method = method;
        return this;
    }

    public String getUploadId() {
        return this.uploadId;
    }

    public PrepareMediaUploadResponse setUploadId(String uploadId) {
        this.uploadId = uploadId;
        return this;
    }

    public String getUploadTarget() {
        return this.uploadTarget;
    }

    public PrepareMediaUploadResponse setUploadTarget(String uploadTarget) {
        this.uploadTarget = uploadTarget;
        return this;
    }

    public String getUploadUrl() {
        return this.uploadUrl;
    }

    public PrepareMediaUploadResponse setUploadUrl(String uploadUrl) {
        this.uploadUrl = uploadUrl;
        return this;
    }
}
