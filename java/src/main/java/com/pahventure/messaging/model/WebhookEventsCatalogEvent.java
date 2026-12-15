// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class WebhookEventsCatalogEvent {
    @JsonProperty("category")
    private String category;

    @JsonProperty("description")
    private String description;

    @JsonProperty("event_type")
    private String eventType;

    public String getCategory() {
        return this.category;
    }

    public WebhookEventsCatalogEvent setCategory(String category) {
        this.category = category;
        return this;
    }

    public String getDescription() {
        return this.description;
    }

    public WebhookEventsCatalogEvent setDescription(String description) {
        this.description = description;
        return this;
    }

    public String getEventType() {
        return this.eventType;
    }

    public WebhookEventsCatalogEvent setEventType(String eventType) {
        this.eventType = eventType;
        return this;
    }
}
