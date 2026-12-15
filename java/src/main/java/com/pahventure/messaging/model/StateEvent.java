// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class StateEvent {
    @JsonProperty("created_at")
    private Long createdAt;

    @JsonProperty("entity_id")
    private String entityId;

    @JsonProperty("event_type")
    private String eventType;

    @JsonProperty("line_id")
    private String lineId;

    @JsonProperty("payload")
    private Map<String, Object> payload;

    @JsonProperty("seq")
    private Long seq;

    public Long getCreatedAt() {
        return this.createdAt;
    }

    public StateEvent setCreatedAt(Long createdAt) {
        this.createdAt = createdAt;
        return this;
    }

    public String getEntityId() {
        return this.entityId;
    }

    public StateEvent setEntityId(String entityId) {
        this.entityId = entityId;
        return this;
    }

    public String getEventType() {
        return this.eventType;
    }

    public StateEvent setEventType(String eventType) {
        this.eventType = eventType;
        return this;
    }

    public String getLineId() {
        return this.lineId;
    }

    public StateEvent setLineId(String lineId) {
        this.lineId = lineId;
        return this;
    }

    public Map<String, Object> getPayload() {
        return this.payload;
    }

    public StateEvent setPayload(Map<String, Object> payload) {
        this.payload = payload;
        return this;
    }

    public Long getSeq() {
        return this.seq;
    }

    public StateEvent setSeq(Long seq) {
        this.seq = seq;
        return this;
    }
}
