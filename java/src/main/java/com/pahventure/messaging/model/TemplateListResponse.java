// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class TemplateListResponse {
    @JsonProperty("templates")
    private List<Template> templates;

    public List<Template> getTemplates() {
        return this.templates;
    }

    public TemplateListResponse setTemplates(List<Template> templates) {
        this.templates = templates;
        return this;
    }
}
