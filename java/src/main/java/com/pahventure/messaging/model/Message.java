// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class Message {
    @JsonProperty("body_text")
    private String bodyText;

    @JsonProperty("caption")
    private String caption;

    @JsonProperty("conversation_id")
    private String conversationId;

    @JsonProperty("direction")
    private String direction;

    @JsonProperty("is_failed")
    private Boolean isFailed;

    @JsonProperty("media_file_id")
    private String mediaFileId;

    @JsonProperty("media_file_name")
    private String mediaFileName;

    @JsonProperty("media_mime_type")
    private String mediaMimeType;

    @JsonProperty("media_url")
    private String mediaUrl;

    @JsonProperty("message_id")
    private String messageId;

    @JsonProperty("meta_error_code")
    private Long metaErrorCode;

    @JsonProperty("msg_type")
    private String msgType;

    @JsonProperty("origin")
    private String origin;

    @JsonProperty("phone_number_id")
    private String phoneNumberId;

    @JsonProperty("sent_at")
    private Long sentAt;

    @JsonProperty("status")
    private String status;

    @JsonProperty("wamid")
    private String wamid;

    public String getBodyText() {
        return this.bodyText;
    }

    public Message setBodyText(String bodyText) {
        this.bodyText = bodyText;
        return this;
    }

    public String getCaption() {
        return this.caption;
    }

    public Message setCaption(String caption) {
        this.caption = caption;
        return this;
    }

    public String getConversationId() {
        return this.conversationId;
    }

    public Message setConversationId(String conversationId) {
        this.conversationId = conversationId;
        return this;
    }

    public String getDirection() {
        return this.direction;
    }

    public Message setDirection(String direction) {
        this.direction = direction;
        return this;
    }

    public Boolean getIsFailed() {
        return this.isFailed;
    }

    public Message setIsFailed(Boolean isFailed) {
        this.isFailed = isFailed;
        return this;
    }

    public String getMediaFileId() {
        return this.mediaFileId;
    }

    public Message setMediaFileId(String mediaFileId) {
        this.mediaFileId = mediaFileId;
        return this;
    }

    public String getMediaFileName() {
        return this.mediaFileName;
    }

    public Message setMediaFileName(String mediaFileName) {
        this.mediaFileName = mediaFileName;
        return this;
    }

    public String getMediaMimeType() {
        return this.mediaMimeType;
    }

    public Message setMediaMimeType(String mediaMimeType) {
        this.mediaMimeType = mediaMimeType;
        return this;
    }

    public String getMediaUrl() {
        return this.mediaUrl;
    }

    public Message setMediaUrl(String mediaUrl) {
        this.mediaUrl = mediaUrl;
        return this;
    }

    public String getMessageId() {
        return this.messageId;
    }

    public Message setMessageId(String messageId) {
        this.messageId = messageId;
        return this;
    }

    public Long getMetaErrorCode() {
        return this.metaErrorCode;
    }

    public Message setMetaErrorCode(Long metaErrorCode) {
        this.metaErrorCode = metaErrorCode;
        return this;
    }

    public String getMsgType() {
        return this.msgType;
    }

    public Message setMsgType(String msgType) {
        this.msgType = msgType;
        return this;
    }

    public String getOrigin() {
        return this.origin;
    }

    public Message setOrigin(String origin) {
        this.origin = origin;
        return this;
    }

    public String getPhoneNumberId() {
        return this.phoneNumberId;
    }

    public Message setPhoneNumberId(String phoneNumberId) {
        this.phoneNumberId = phoneNumberId;
        return this;
    }

    public Long getSentAt() {
        return this.sentAt;
    }

    public Message setSentAt(Long sentAt) {
        this.sentAt = sentAt;
        return this;
    }

    public String getStatus() {
        return this.status;
    }

    public Message setStatus(String status) {
        this.status = status;
        return this;
    }

    public String getWamid() {
        return this.wamid;
    }

    public Message setWamid(String wamid) {
        this.wamid = wamid;
        return this;
    }
}
