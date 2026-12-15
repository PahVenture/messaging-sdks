// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class MessageSearchResponse {
    @JsonProperty("query")
    private String query;

    @JsonProperty("results")
    private List<Message> results;

    public String getQuery() {
        return this.query;
    }

    public MessageSearchResponse setQuery(String query) {
        this.query = query;
        return this;
    }

    public List<Message> getResults() {
        return this.results;
    }

    public MessageSearchResponse setResults(List<Message> results) {
        this.results = results;
        return this;
    }
}
