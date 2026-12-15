// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CreateReplyDraftRequest {
    @JsonProperty("body")
    private String body;

    @JsonProperty("conversation_id")
    private String conversationId;

    @JsonProperty("phone_number_id")
    private String phoneNumberId;

    @JsonProperty("recipient")
    private String recipient;

    @JsonProperty("reply_to_wamid")
    private String replyToWamid;

    @JsonProperty("to")
    private String to;

    public String getBody() {
        return this.body;
    }

    public CreateReplyDraftRequest setBody(String body) {
        this.body = body;
        return this;
    }

    public String getConversationId() {
        return this.conversationId;
    }

    public CreateReplyDraftRequest setConversationId(String conversationId) {
        this.conversationId = conversationId;
        return this;
    }

    public String getPhoneNumberId() {
        return this.phoneNumberId;
    }

    public CreateReplyDraftRequest setPhoneNumberId(String phoneNumberId) {
        this.phoneNumberId = phoneNumberId;
        return this;
    }

    public String getRecipient() {
        return this.recipient;
    }

    public CreateReplyDraftRequest setRecipient(String recipient) {
        this.recipient = recipient;
        return this;
    }

    public String getReplyToWamid() {
        return this.replyToWamid;
    }

    public CreateReplyDraftRequest setReplyToWamid(String replyToWamid) {
        this.replyToWamid = replyToWamid;
        return this;
    }

    public String getTo() {
        return this.to;
    }

    public CreateReplyDraftRequest setTo(String to) {
        this.to = to;
        return this;
    }
}
