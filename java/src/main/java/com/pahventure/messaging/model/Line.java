// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class Line {
    @JsonProperty("delivery_mode")
    private String deliveryMode;

    @JsonProperty("display_phone_number")
    private String displayPhoneNumber;

    @JsonProperty("messaging_account_id")
    private String messagingAccountId;

    @JsonProperty("meta_status")
    private String metaStatus;

    @JsonProperty("mps_limit")
    private Long mpsLimit;

    @JsonProperty("onboarding_mode")
    private String onboardingMode;

    @JsonProperty("phone_number_id")
    private String phoneNumberId;

    @JsonProperty("quality_rating")
    private String qualityRating;

    @JsonProperty("registration_state")
    private String registrationState;

    @JsonProperty("verified_name")
    private String verifiedName;

    public String getDeliveryMode() {
        return this.deliveryMode;
    }

    public Line setDeliveryMode(String deliveryMode) {
        this.deliveryMode = deliveryMode;
        return this;
    }

    public String getDisplayPhoneNumber() {
        return this.displayPhoneNumber;
    }

    public Line setDisplayPhoneNumber(String displayPhoneNumber) {
        this.displayPhoneNumber = displayPhoneNumber;
        return this;
    }

    public String getMessagingAccountId() {
        return this.messagingAccountId;
    }

    public Line setMessagingAccountId(String messagingAccountId) {
        this.messagingAccountId = messagingAccountId;
        return this;
    }

    public String getMetaStatus() {
        return this.metaStatus;
    }

    public Line setMetaStatus(String metaStatus) {
        this.metaStatus = metaStatus;
        return this;
    }

    public Long getMpsLimit() {
        return this.mpsLimit;
    }

    public Line setMpsLimit(Long mpsLimit) {
        this.mpsLimit = mpsLimit;
        return this;
    }

    public String getOnboardingMode() {
        return this.onboardingMode;
    }

    public Line setOnboardingMode(String onboardingMode) {
        this.onboardingMode = onboardingMode;
        return this;
    }

    public String getPhoneNumberId() {
        return this.phoneNumberId;
    }

    public Line setPhoneNumberId(String phoneNumberId) {
        this.phoneNumberId = phoneNumberId;
        return this;
    }

    public String getQualityRating() {
        return this.qualityRating;
    }

    public Line setQualityRating(String qualityRating) {
        this.qualityRating = qualityRating;
        return this;
    }

    public String getRegistrationState() {
        return this.registrationState;
    }

    public Line setRegistrationState(String registrationState) {
        this.registrationState = registrationState;
        return this;
    }

    public String getVerifiedName() {
        return this.verifiedName;
    }

    public Line setVerifiedName(String verifiedName) {
        this.verifiedName = verifiedName;
        return this;
    }
}
