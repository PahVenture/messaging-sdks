// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ReplyDraft {
    @JsonProperty("body_text")
    private String bodyText;

    @JsonProperty("conversation_id")
    private String conversationId;

    @JsonProperty("created_at")
    private Long createdAt;

    @JsonProperty("draft_id")
    private String draftId;

    @JsonProperty("phone_number_id")
    private String phoneNumberId;

    @JsonProperty("source")
    private String source;

    @JsonProperty("status")
    private String status;

    @JsonProperty("to")
    private String to;

    public String getBodyText() {
        return this.bodyText;
    }

    public ReplyDraft setBodyText(String bodyText) {
        this.bodyText = bodyText;
        return this;
    }

    public String getConversationId() {
        return this.conversationId;
    }

    public ReplyDraft setConversationId(String conversationId) {
        this.conversationId = conversationId;
        return this;
    }

    public Long getCreatedAt() {
        return this.createdAt;
    }

    public ReplyDraft setCreatedAt(Long createdAt) {
        this.createdAt = createdAt;
        return this;
    }

    public String getDraftId() {
        return this.draftId;
    }

    public ReplyDraft setDraftId(String draftId) {
        this.draftId = draftId;
        return this;
    }

    public String getPhoneNumberId() {
        return this.phoneNumberId;
    }

    public ReplyDraft setPhoneNumberId(String phoneNumberId) {
        this.phoneNumberId = phoneNumberId;
        return this;
    }

    public String getSource() {
        return this.source;
    }

    public ReplyDraft setSource(String source) {
        this.source = source;
        return this;
    }

    public String getStatus() {
        return this.status;
    }

    public ReplyDraft setStatus(String status) {
        this.status = status;
        return this;
    }

    public String getTo() {
        return this.to;
    }

    public ReplyDraft setTo(String to) {
        this.to = to;
        return this;
    }
}
