// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class Contact {
    @JsonProperty("blocked")
    private Boolean blocked;

    @JsonProperty("bsuid")
    private String bsuid;

    @JsonProperty("contact_id")
    private String contactId;

    @JsonProperty("phone_number_id")
    private String phoneNumberId;

    @JsonProperty("profile_name")
    private String profileName;

    @JsonProperty("updated_at")
    private Long updatedAt;

    @JsonProperty("username")
    private String username;

    @JsonProperty("wa_id")
    private String waId;

    public Boolean getBlocked() {
        return this.blocked;
    }

    public Contact setBlocked(Boolean blocked) {
        this.blocked = blocked;
        return this;
    }

    public String getBsuid() {
        return this.bsuid;
    }

    public Contact setBsuid(String bsuid) {
        this.bsuid = bsuid;
        return this;
    }

    public String getContactId() {
        return this.contactId;
    }

    public Contact setContactId(String contactId) {
        this.contactId = contactId;
        return this;
    }

    public String getPhoneNumberId() {
        return this.phoneNumberId;
    }

    public Contact setPhoneNumberId(String phoneNumberId) {
        this.phoneNumberId = phoneNumberId;
        return this;
    }

    public String getProfileName() {
        return this.profileName;
    }

    public Contact setProfileName(String profileName) {
        this.profileName = profileName;
        return this;
    }

    public Long getUpdatedAt() {
        return this.updatedAt;
    }

    public Contact setUpdatedAt(Long updatedAt) {
        this.updatedAt = updatedAt;
        return this;
    }

    public String getUsername() {
        return this.username;
    }

    public Contact setUsername(String username) {
        this.username = username;
        return this;
    }

    public String getWaId() {
        return this.waId;
    }

    public Contact setWaId(String waId) {
        this.waId = waId;
        return this;
    }
}
