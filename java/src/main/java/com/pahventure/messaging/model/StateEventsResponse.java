// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class StateEventsResponse {
    @JsonProperty("cursor_seq")
    private Long cursorSeq;

    @JsonProperty("events")
    private List<StateEvent> events;

    @JsonProperty("since_seq")
    private Long sinceSeq;

    public Long getCursorSeq() {
        return this.cursorSeq;
    }

    public StateEventsResponse setCursorSeq(Long cursorSeq) {
        this.cursorSeq = cursorSeq;
        return this;
    }

    public List<StateEvent> getEvents() {
        return this.events;
    }

    public StateEventsResponse setEvents(List<StateEvent> events) {
        this.events = events;
        return this;
    }

    public Long getSinceSeq() {
        return this.sinceSeq;
    }

    public StateEventsResponse setSinceSeq(Long sinceSeq) {
        this.sinceSeq = sinceSeq;
        return this;
    }
}
