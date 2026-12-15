// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class HealthResponse {
    @JsonProperty("ok")
    private Boolean ok;

    @JsonProperty("service")
    private String service;

    @JsonProperty("status")
    private String status;

    public Boolean getOk() {
        return this.ok;
    }

    public HealthResponse setOk(Boolean ok) {
        this.ok = ok;
        return this;
    }

    public String getService() {
        return this.service;
    }

    public HealthResponse setService(String service) {
        this.service = service;
        return this;
    }

    public String getStatus() {
        return this.status;
    }

    public HealthResponse setStatus(String status) {
        this.status = status;
        return this;
    }
}
