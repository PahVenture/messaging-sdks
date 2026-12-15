// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class BillingCheckoutRequest {
    @JsonProperty("apply_launch_promo")
    private Boolean applyLaunchPromo;

    @JsonProperty("cycle")
    private String cycle;

    @JsonProperty("kind")
    private String kind;

    @JsonProperty("plan_id")
    private String planId;

    @JsonProperty("topup_usd")
    private Long topupUsd;

    public Boolean getApplyLaunchPromo() {
        return this.applyLaunchPromo;
    }

    public BillingCheckoutRequest setApplyLaunchPromo(Boolean applyLaunchPromo) {
        this.applyLaunchPromo = applyLaunchPromo;
        return this;
    }

    public String getCycle() {
        return this.cycle;
    }

    public BillingCheckoutRequest setCycle(String cycle) {
        this.cycle = cycle;
        return this;
    }

    public String getKind() {
        return this.kind;
    }

    public BillingCheckoutRequest setKind(String kind) {
        this.kind = kind;
        return this;
    }

    public String getPlanId() {
        return this.planId;
    }

    public BillingCheckoutRequest setPlanId(String planId) {
        this.planId = planId;
        return this;
    }

    public Long getTopupUsd() {
        return this.topupUsd;
    }

    public BillingCheckoutRequest setTopupUsd(Long topupUsd) {
        this.topupUsd = topupUsd;
        return this;
    }
}
