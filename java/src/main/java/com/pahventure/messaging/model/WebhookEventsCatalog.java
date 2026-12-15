// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class WebhookEventsCatalog {
    @JsonProperty("events")
    private List<WebhookEventsCatalogEvent> events;

    @JsonProperty("presets")
    private List<WebhookEventsCatalogPreset> presets;

    @JsonProperty("wildcards")
    private List<WebhookEventsCatalogWildcard> wildcards;

    public List<WebhookEventsCatalogEvent> getEvents() {
        return this.events;
    }

    public WebhookEventsCatalog setEvents(List<WebhookEventsCatalogEvent> events) {
        this.events = events;
        return this;
    }

    public List<WebhookEventsCatalogPreset> getPresets() {
        return this.presets;
    }

    public WebhookEventsCatalog setPresets(List<WebhookEventsCatalogPreset> presets) {
        this.presets = presets;
        return this;
    }

    public List<WebhookEventsCatalogWildcard> getWildcards() {
        return this.wildcards;
    }

    public WebhookEventsCatalog setWildcards(List<WebhookEventsCatalogWildcard> wildcards) {
        this.wildcards = wildcards;
        return this;
    }
}
