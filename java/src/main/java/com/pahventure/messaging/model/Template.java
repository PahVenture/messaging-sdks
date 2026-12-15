// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class Template {
    @JsonProperty("category")
    private String category;

    @JsonProperty("components_json")
    private String componentsJson;

    @JsonProperty("language")
    private String language;

    @JsonProperty("messaging_account_id")
    private String messagingAccountId;

    @JsonProperty("name")
    private String name;

    @JsonProperty("status")
    private String status;

    @JsonProperty("template_id")
    private String templateId;

    public String getCategory() {
        return this.category;
    }

    public Template setCategory(String category) {
        this.category = category;
        return this;
    }

    public String getComponentsJson() {
        return this.componentsJson;
    }

    public Template setComponentsJson(String componentsJson) {
        this.componentsJson = componentsJson;
        return this;
    }

    public String getLanguage() {
        return this.language;
    }

    public Template setLanguage(String language) {
        this.language = language;
        return this;
    }

    public String getMessagingAccountId() {
        return this.messagingAccountId;
    }

    public Template setMessagingAccountId(String messagingAccountId) {
        this.messagingAccountId = messagingAccountId;
        return this;
    }

    public String getName() {
        return this.name;
    }

    public Template setName(String name) {
        this.name = name;
        return this;
    }

    public String getStatus() {
        return this.status;
    }

    public Template setStatus(String status) {
        this.status = status;
        return this;
    }

    public String getTemplateId() {
        return this.templateId;
    }

    public Template setTemplateId(String templateId) {
        this.templateId = templateId;
        return this;
    }
}
