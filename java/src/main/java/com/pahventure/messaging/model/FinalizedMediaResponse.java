// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class FinalizedMediaResponse {
    @JsonProperty("byte_len")
    private Long byteLen;

    @JsonProperty("direct_signed_download_url")
    private String directSignedDownloadUrl;

    @JsonProperty("download_url_expires_at")
    private Long downloadUrlExpiresAt;

    @JsonProperty("file_id")
    private String fileId;

    @JsonProperty("file_name")
    private String fileName;

    @JsonProperty("kind")
    private String kind;

    @JsonProperty("mime_type")
    private String mimeType;

    @JsonProperty("ok")
    private Boolean ok;

    @JsonProperty("sha256")
    private String sha256;

    @JsonProperty("signed_download_url")
    private String signedDownloadUrl;

    @JsonProperty("upload_id")
    private String uploadId;

    public Long getByteLen() {
        return this.byteLen;
    }

    public FinalizedMediaResponse setByteLen(Long byteLen) {
        this.byteLen = byteLen;
        return this;
    }

    public String getDirectSignedDownloadUrl() {
        return this.directSignedDownloadUrl;
    }

    public FinalizedMediaResponse setDirectSignedDownloadUrl(String directSignedDownloadUrl) {
        this.directSignedDownloadUrl = directSignedDownloadUrl;
        return this;
    }

    public Long getDownloadUrlExpiresAt() {
        return this.downloadUrlExpiresAt;
    }

    public FinalizedMediaResponse setDownloadUrlExpiresAt(Long downloadUrlExpiresAt) {
        this.downloadUrlExpiresAt = downloadUrlExpiresAt;
        return this;
    }

    public String getFileId() {
        return this.fileId;
    }

    public FinalizedMediaResponse setFileId(String fileId) {
        this.fileId = fileId;
        return this;
    }

    public String getFileName() {
        return this.fileName;
    }

    public FinalizedMediaResponse setFileName(String fileName) {
        this.fileName = fileName;
        return this;
    }

    public String getKind() {
        return this.kind;
    }

    public FinalizedMediaResponse setKind(String kind) {
        this.kind = kind;
        return this;
    }

    public String getMimeType() {
        return this.mimeType;
    }

    public FinalizedMediaResponse setMimeType(String mimeType) {
        this.mimeType = mimeType;
        return this;
    }

    public Boolean getOk() {
        return this.ok;
    }

    public FinalizedMediaResponse setOk(Boolean ok) {
        this.ok = ok;
        return this;
    }

    public String getSha256() {
        return this.sha256;
    }

    public FinalizedMediaResponse setSha256(String sha256) {
        this.sha256 = sha256;
        return this;
    }

    public String getSignedDownloadUrl() {
        return this.signedDownloadUrl;
    }

    public FinalizedMediaResponse setSignedDownloadUrl(String signedDownloadUrl) {
        this.signedDownloadUrl = signedDownloadUrl;
        return this;
    }

    public String getUploadId() {
        return this.uploadId;
    }

    public FinalizedMediaResponse setUploadId(String uploadId) {
        this.uploadId = uploadId;
        return this;
    }
}
