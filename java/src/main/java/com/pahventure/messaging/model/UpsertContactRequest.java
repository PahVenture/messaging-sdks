// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class UpsertContactRequest {
    @JsonProperty("bsuid")
    private String bsuid;

    @JsonProperty("phone_number_id")
    private String phoneNumberId;

    @JsonProperty("profile_name")
    private String profileName;

    @JsonProperty("wa_id")
    private String waId;

    public String getBsuid() {
        return this.bsuid;
    }

    public UpsertContactRequest setBsuid(String bsuid) {
        this.bsuid = bsuid;
        return this;
    }

    public String getPhoneNumberId() {
        return this.phoneNumberId;
    }

    public UpsertContactRequest setPhoneNumberId(String phoneNumberId) {
        this.phoneNumberId = phoneNumberId;
        return this;
    }

    public String getProfileName() {
        return this.profileName;
    }

    public UpsertContactRequest setProfileName(String profileName) {
        this.profileName = profileName;
        return this;
    }

    public String getWaId() {
        return this.waId;
    }

    public UpsertContactRequest setWaId(String waId) {
        this.waId = waId;
        return this;
    }
}
