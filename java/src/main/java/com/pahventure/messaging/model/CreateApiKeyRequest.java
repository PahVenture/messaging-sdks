// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CreateApiKeyRequest {
    @JsonProperty("allowed_line_ids")
    private List<String> allowedLineIds;

    @JsonProperty("name")
    private String name;

    @JsonProperty("scopes")
    private List<String> scopes;

    public List<String> getAllowedLineIds() {
        return this.allowedLineIds;
    }

    public CreateApiKeyRequest setAllowedLineIds(List<String> allowedLineIds) {
        this.allowedLineIds = allowedLineIds;
        return this;
    }

    public String getName() {
        return this.name;
    }

    public CreateApiKeyRequest setName(String name) {
        this.name = name;
        return this;
    }

    public List<String> getScopes() {
        return this.scopes;
    }

    public CreateApiKeyRequest setScopes(List<String> scopes) {
        this.scopes = scopes;
        return this;
    }
}
