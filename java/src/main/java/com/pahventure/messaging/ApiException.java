// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging;

public class ApiException extends RuntimeException {
    private final int status;
    private final String code;
    private final String requestId;
    private final String rawBody;

    public ApiException(String message, int status, String code, String requestId, String rawBody) {
        super(message);
        this.status = status;
        this.code = code;
        this.requestId = requestId;
        this.rawBody = rawBody;
    }

    public int getStatus() {
        return status;
    }

    public String getCode() {
        return code;
    }

    public String getRequestId() {
        return requestId;
    }

    public String getRawBody() {
        return rawBody;
    }
}
