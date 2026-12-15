// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CreateTemplateRequest {
    @JsonProperty("category")
    private String category;

    @JsonProperty("components")
    private List<Map<String, Object>> components;

    @JsonProperty("header_file_id")
    private String headerFileId;

    @JsonProperty("language")
    private String language;

    @JsonProperty("name")
    private String name;

    public String getCategory() {
        return this.category;
    }

    public CreateTemplateRequest setCategory(String category) {
        this.category = category;
        return this;
    }

    public List<Map<String, Object>> getComponents() {
        return this.components;
    }

    public CreateTemplateRequest setComponents(List<Map<String, Object>> components) {
        this.components = components;
        return this;
    }

    public String getHeaderFileId() {
        return this.headerFileId;
    }

    public CreateTemplateRequest setHeaderFileId(String headerFileId) {
        this.headerFileId = headerFileId;
        return this;
    }

    public String getLanguage() {
        return this.language;
    }

    public CreateTemplateRequest setLanguage(String language) {
        this.language = language;
        return this;
    }

    public String getName() {
        return this.name;
    }

    public CreateTemplateRequest setName(String name) {
        this.name = name;
        return this;
    }
}
