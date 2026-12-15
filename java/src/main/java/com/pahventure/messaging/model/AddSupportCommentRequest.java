// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class AddSupportCommentRequest {
    @JsonProperty("body")
    private String body;

    @JsonProperty("file_ids")
    private List<String> fileIds;

    public String getBody() {
        return this.body;
    }

    public AddSupportCommentRequest setBody(String body) {
        this.body = body;
        return this;
    }

    public List<String> getFileIds() {
        return this.fileIds;
    }

    public AddSupportCommentRequest setFileIds(List<String> fileIds) {
        this.fileIds = fileIds;
        return this;
    }
}
