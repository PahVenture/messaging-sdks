// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class MediaAttachmentRef {
    @JsonProperty("caption")
    private String caption;

    @JsonProperty("file_id")
    private String fileId;

    @JsonProperty("filename")
    private String filename;

    @JsonProperty("id")
    private String id;

    @JsonProperty("link")
    private String link;

    @JsonProperty("upload_id")
    private String uploadId;

    @JsonProperty("voice")
    private Boolean voice;

    public String getCaption() {
        return this.caption;
    }

    public MediaAttachmentRef setCaption(String caption) {
        this.caption = caption;
        return this;
    }

    public String getFileId() {
        return this.fileId;
    }

    public MediaAttachmentRef setFileId(String fileId) {
        this.fileId = fileId;
        return this;
    }

    public String getFilename() {
        return this.filename;
    }

    public MediaAttachmentRef setFilename(String filename) {
        this.filename = filename;
        return this;
    }

    public String getId() {
        return this.id;
    }

    public MediaAttachmentRef setId(String id) {
        this.id = id;
        return this;
    }

    public String getLink() {
        return this.link;
    }

    public MediaAttachmentRef setLink(String link) {
        this.link = link;
        return this;
    }

    public String getUploadId() {
        return this.uploadId;
    }

    public MediaAttachmentRef setUploadId(String uploadId) {
        this.uploadId = uploadId;
        return this;
    }

    public Boolean getVoice() {
        return this.voice;
    }

    public MediaAttachmentRef setVoice(Boolean voice) {
        this.voice = voice;
        return this;
    }
}
