// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class WebhookEventsCatalogPreset {
    @JsonProperty("events")
    private List<String> events;

    @JsonProperty("id")
    private String id;

    @JsonProperty("label")
    private String label;

    public List<String> getEvents() {
        return this.events;
    }

    public WebhookEventsCatalogPreset setEvents(List<String> events) {
        this.events = events;
        return this;
    }

    public String getId() {
        return this.id;
    }

    public WebhookEventsCatalogPreset setId(String id) {
        this.id = id;
        return this;
    }

    public String getLabel() {
        return this.label;
    }

    public WebhookEventsCatalogPreset setLabel(String label) {
        this.label = label;
        return this;
    }
}
