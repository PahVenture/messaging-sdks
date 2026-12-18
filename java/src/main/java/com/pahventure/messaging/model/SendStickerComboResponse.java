// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class SendStickerComboResponse {
    @JsonProperty("audio")
    private SendMessageResponse audio;

    @JsonProperty("audio_error")
    private String audioError;

    @JsonProperty("mode")
    private String mode;

    @JsonProperty("partial")
    private Boolean partial;

    @JsonProperty("sticker")
    private SendMessageResponse sticker;

    public SendMessageResponse getAudio() {
        return this.audio;
    }

    public SendStickerComboResponse setAudio(SendMessageResponse audio) {
        this.audio = audio;
        return this;
    }

    public String getAudioError() {
        return this.audioError;
    }

    public SendStickerComboResponse setAudioError(String audioError) {
        this.audioError = audioError;
        return this;
    }

    public String getMode() {
        return this.mode;
    }

    public SendStickerComboResponse setMode(String mode) {
        this.mode = mode;
        return this;
    }

    public Boolean getPartial() {
        return this.partial;
    }

    public SendStickerComboResponse setPartial(Boolean partial) {
        this.partial = partial;
        return this;
    }

    public SendMessageResponse getSticker() {
        return this.sticker;
    }

    public SendStickerComboResponse setSticker(SendMessageResponse sticker) {
        this.sticker = sticker;
        return this;
    }
}
