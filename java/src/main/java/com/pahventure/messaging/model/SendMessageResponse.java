// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class SendMessageResponse {
    @JsonProperty("conversation_id")
    private String conversationId;

    @JsonProperty("cursor_seq")
    private Long cursorSeq;

    @JsonProperty("message_id")
    private String messageId;

    @JsonProperty("wamid")
    private String wamid;

    public String getConversationId() {
        return this.conversationId;
    }

    public SendMessageResponse setConversationId(String conversationId) {
        this.conversationId = conversationId;
        return this;
    }

    public Long getCursorSeq() {
        return this.cursorSeq;
    }

    public SendMessageResponse setCursorSeq(Long cursorSeq) {
        this.cursorSeq = cursorSeq;
        return this;
    }

    public String getMessageId() {
        return this.messageId;
    }

    public SendMessageResponse setMessageId(String messageId) {
        this.messageId = messageId;
        return this;
    }

    public String getWamid() {
        return this.wamid;
    }

    public SendMessageResponse setWamid(String wamid) {
        this.wamid = wamid;
        return this;
    }
}
