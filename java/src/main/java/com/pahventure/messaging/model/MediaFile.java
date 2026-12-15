// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class MediaFile {
    @JsonProperty("byte_len")
    private Long byteLen;

    @JsonProperty("created_at")
    private Long createdAt;

    @JsonProperty("file_id")
    private String fileId;

    @JsonProperty("file_name")
    private String fileName;

    @JsonProperty("kind")
    private String kind;

    @JsonProperty("mime_type")
    private String mimeType;

    @JsonProperty("phone_number_id")
    private String phoneNumberId;

    @JsonProperty("preview_url")
    private String previewUrl;

    @JsonProperty("sha256")
    private String sha256;

    @JsonProperty("status")
    private String status;

    public Long getByteLen() {
        return this.byteLen;
    }

    public MediaFile setByteLen(Long byteLen) {
        this.byteLen = byteLen;
        return this;
    }

    public Long getCreatedAt() {
        return this.createdAt;
    }

    public MediaFile setCreatedAt(Long createdAt) {
        this.createdAt = createdAt;
        return this;
    }

    public String getFileId() {
        return this.fileId;
    }

    public MediaFile setFileId(String fileId) {
        this.fileId = fileId;
        return this;
    }

    public String getFileName() {
        return this.fileName;
    }

    public MediaFile setFileName(String fileName) {
        this.fileName = fileName;
        return this;
    }

    public String getKind() {
        return this.kind;
    }

    public MediaFile setKind(String kind) {
        this.kind = kind;
        return this;
    }

    public String getMimeType() {
        return this.mimeType;
    }

    public MediaFile setMimeType(String mimeType) {
        this.mimeType = mimeType;
        return this;
    }

    public String getPhoneNumberId() {
        return this.phoneNumberId;
    }

    public MediaFile setPhoneNumberId(String phoneNumberId) {
        this.phoneNumberId = phoneNumberId;
        return this;
    }

    public String getPreviewUrl() {
        return this.previewUrl;
    }

    public MediaFile setPreviewUrl(String previewUrl) {
        this.previewUrl = previewUrl;
        return this;
    }

    public String getSha256() {
        return this.sha256;
    }

    public MediaFile setSha256(String sha256) {
        this.sha256 = sha256;
        return this;
    }

    public String getStatus() {
        return this.status;
    }

    public MediaFile setStatus(String status) {
        this.status = status;
        return this;
    }
}
