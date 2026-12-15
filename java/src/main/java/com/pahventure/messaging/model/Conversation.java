// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class Conversation {
    @JsonProperty("contact_id")
    private String contactId;

    @JsonProperty("conversation_id")
    private String conversationId;

    @JsonProperty("last_actor")
    private String lastActor;

    @JsonProperty("last_message_at")
    private Long lastMessageAt;

    @JsonProperty("phone_number_id")
    private String phoneNumberId;

    @JsonProperty("service_window_expires_at")
    private Long serviceWindowExpiresAt;

    @JsonProperty("unread_count")
    private Long unreadCount;

    public String getContactId() {
        return this.contactId;
    }

    public Conversation setContactId(String contactId) {
        this.contactId = contactId;
        return this;
    }

    public String getConversationId() {
        return this.conversationId;
    }

    public Conversation setConversationId(String conversationId) {
        this.conversationId = conversationId;
        return this;
    }

    public String getLastActor() {
        return this.lastActor;
    }

    public Conversation setLastActor(String lastActor) {
        this.lastActor = lastActor;
        return this;
    }

    public Long getLastMessageAt() {
        return this.lastMessageAt;
    }

    public Conversation setLastMessageAt(Long lastMessageAt) {
        this.lastMessageAt = lastMessageAt;
        return this;
    }

    public String getPhoneNumberId() {
        return this.phoneNumberId;
    }

    public Conversation setPhoneNumberId(String phoneNumberId) {
        this.phoneNumberId = phoneNumberId;
        return this;
    }

    public Long getServiceWindowExpiresAt() {
        return this.serviceWindowExpiresAt;
    }

    public Conversation setServiceWindowExpiresAt(Long serviceWindowExpiresAt) {
        this.serviceWindowExpiresAt = serviceWindowExpiresAt;
        return this;
    }

    public Long getUnreadCount() {
        return this.unreadCount;
    }

    public Conversation setUnreadCount(Long unreadCount) {
        this.unreadCount = unreadCount;
        return this;
    }
}
