// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class SendStickerComboRequest {
    @JsonProperty("audio_file_id")
    private String audioFileId;

    @JsonProperty("recipient")
    private String recipient;

    @JsonProperty("reply_to_wamid")
    private String replyToWamid;

    @JsonProperty("sticker_file_id")
    private String stickerFileId;

    @JsonProperty("to")
    private String to;

    @JsonProperty("voice")
    private Boolean voice;

    public String getAudioFileId() {
        return this.audioFileId;
    }

    public SendStickerComboRequest setAudioFileId(String audioFileId) {
        this.audioFileId = audioFileId;
        return this;
    }

    public String getRecipient() {
        return this.recipient;
    }

    public SendStickerComboRequest setRecipient(String recipient) {
        this.recipient = recipient;
        return this;
    }

    public String getReplyToWamid() {
        return this.replyToWamid;
    }

    public SendStickerComboRequest setReplyToWamid(String replyToWamid) {
        this.replyToWamid = replyToWamid;
        return this;
    }

    public String getStickerFileId() {
        return this.stickerFileId;
    }

    public SendStickerComboRequest setStickerFileId(String stickerFileId) {
        this.stickerFileId = stickerFileId;
        return this;
    }

    public String getTo() {
        return this.to;
    }

    public SendStickerComboRequest setTo(String to) {
        this.to = to;
        return this;
    }

    public Boolean getVoice() {
        return this.voice;
    }

    public SendStickerComboRequest setVoice(Boolean voice) {
        this.voice = voice;
        return this;
    }
}
