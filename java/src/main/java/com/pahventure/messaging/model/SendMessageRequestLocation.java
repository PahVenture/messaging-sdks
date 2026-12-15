// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class SendMessageRequestLocation {
    @JsonProperty("address")
    private String address;

    @JsonProperty("latitude")
    private Double latitude;

    @JsonProperty("longitude")
    private Double longitude;

    @JsonProperty("name")
    private String name;

    public String getAddress() {
        return this.address;
    }

    public SendMessageRequestLocation setAddress(String address) {
        this.address = address;
        return this;
    }

    public Double getLatitude() {
        return this.latitude;
    }

    public SendMessageRequestLocation setLatitude(Double latitude) {
        this.latitude = latitude;
        return this;
    }

    public Double getLongitude() {
        return this.longitude;
    }

    public SendMessageRequestLocation setLongitude(Double longitude) {
        this.longitude = longitude;
        return this;
    }

    public String getName() {
        return this.name;
    }

    public SendMessageRequestLocation setName(String name) {
        this.name = name;
        return this;
    }
}
