// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class SendMessageRequestReaction {
    @JsonProperty("emoji")
    private String emoji;

    @JsonProperty("message_id")
    private String messageId;

    public String getEmoji() {
        return this.emoji;
    }

    public SendMessageRequestReaction setEmoji(String emoji) {
        this.emoji = emoji;
        return this;
    }

    public String getMessageId() {
        return this.messageId;
    }

    public SendMessageRequestReaction setMessageId(String messageId) {
        this.messageId = messageId;
        return this;
    }
}
