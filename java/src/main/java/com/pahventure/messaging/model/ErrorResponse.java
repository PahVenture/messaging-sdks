// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ErrorResponse {
    @JsonProperty("error")
    private String error;

    @JsonProperty("message")
    private String message;

    @JsonProperty("request_id")
    private String requestId;

    public String getError() {
        return this.error;
    }

    public ErrorResponse setError(String error) {
        this.error = error;
        return this;
    }

    public String getMessage() {
        return this.message;
    }

    public ErrorResponse setMessage(String message) {
        this.message = message;
        return this;
    }

    public String getRequestId() {
        return this.requestId;
    }

    public ErrorResponse setRequestId(String requestId) {
        this.requestId = requestId;
        return this;
    }
}
