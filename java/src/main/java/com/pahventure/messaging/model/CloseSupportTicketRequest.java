// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CloseSupportTicketRequest {
    @JsonProperty("note")
    private String note;

    @JsonProperty("resolution")
    private String resolution;

    public String getNote() {
        return this.note;
    }

    public CloseSupportTicketRequest setNote(String note) {
        this.note = note;
        return this;
    }

    public String getResolution() {
        return this.resolution;
    }

    public CloseSupportTicketRequest setResolution(String resolution) {
        this.resolution = resolution;
        return this;
    }
}
