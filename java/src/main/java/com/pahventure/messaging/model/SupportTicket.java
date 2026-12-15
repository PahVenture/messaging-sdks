// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class SupportTicket {
    @JsonProperty("created_at")
    private Long createdAt;

    @JsonProperty("phone_number_id")
    private String phoneNumberId;

    @JsonProperty("pqr_type")
    private String pqrType;

    @JsonProperty("priority")
    private String priority;

    @JsonProperty("status")
    private String status;

    @JsonProperty("support_ticket_id")
    private String supportTicketId;

    @JsonProperty("title")
    private String title;

    @JsonProperty("updated_at")
    private Long updatedAt;

    public Long getCreatedAt() {
        return this.createdAt;
    }

    public SupportTicket setCreatedAt(Long createdAt) {
        this.createdAt = createdAt;
        return this;
    }

    public String getPhoneNumberId() {
        return this.phoneNumberId;
    }

    public SupportTicket setPhoneNumberId(String phoneNumberId) {
        this.phoneNumberId = phoneNumberId;
        return this;
    }

    public String getPqrType() {
        return this.pqrType;
    }

    public SupportTicket setPqrType(String pqrType) {
        this.pqrType = pqrType;
        return this;
    }

    public String getPriority() {
        return this.priority;
    }

    public SupportTicket setPriority(String priority) {
        this.priority = priority;
        return this;
    }

    public String getStatus() {
        return this.status;
    }

    public SupportTicket setStatus(String status) {
        this.status = status;
        return this;
    }

    public String getSupportTicketId() {
        return this.supportTicketId;
    }

    public SupportTicket setSupportTicketId(String supportTicketId) {
        this.supportTicketId = supportTicketId;
        return this;
    }

    public String getTitle() {
        return this.title;
    }

    public SupportTicket setTitle(String title) {
        this.title = title;
        return this;
    }

    public Long getUpdatedAt() {
        return this.updatedAt;
    }

    public SupportTicket setUpdatedAt(Long updatedAt) {
        this.updatedAt = updatedAt;
        return this;
    }
}
