// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class PrepareMediaUploadRequest {
    @JsonProperty("file_name")
    private String fileName;

    @JsonProperty("kind")
    private String kind;

    @JsonProperty("mime_type")
    private String mimeType;

    @JsonProperty("phone_number_id")
    private String phoneNumberId;

    @JsonProperty("sha256")
    private String sha256;

    @JsonProperty("size")
    private Long size;

    @JsonProperty("upload_target")
    private String uploadTarget;

    public String getFileName() {
        return this.fileName;
    }

    public PrepareMediaUploadRequest setFileName(String fileName) {
        this.fileName = fileName;
        return this;
    }

    public String getKind() {
        return this.kind;
    }

    public PrepareMediaUploadRequest setKind(String kind) {
        this.kind = kind;
        return this;
    }

    public String getMimeType() {
        return this.mimeType;
    }

    public PrepareMediaUploadRequest setMimeType(String mimeType) {
        this.mimeType = mimeType;
        return this;
    }

    public String getPhoneNumberId() {
        return this.phoneNumberId;
    }

    public PrepareMediaUploadRequest setPhoneNumberId(String phoneNumberId) {
        this.phoneNumberId = phoneNumberId;
        return this;
    }

    public String getSha256() {
        return this.sha256;
    }

    public PrepareMediaUploadRequest setSha256(String sha256) {
        this.sha256 = sha256;
        return this;
    }

    public Long getSize() {
        return this.size;
    }

    public PrepareMediaUploadRequest setSize(Long size) {
        this.size = size;
        return this;
    }

    public String getUploadTarget() {
        return this.uploadTarget;
    }

    public PrepareMediaUploadRequest setUploadTarget(String uploadTarget) {
        this.uploadTarget = uploadTarget;
        return this;
    }
}
