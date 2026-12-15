// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class SendMessageRequest {
    @JsonProperty("audio")
    private MediaAttachmentRef audio;

    @JsonProperty("contacts")
    private List<Map<String, Object>> contacts;

    @JsonProperty("document")
    private MediaAttachmentRef document;

    @JsonProperty("image")
    private MediaAttachmentRef image;

    @JsonProperty("interactive")
    private Map<String, Object> interactive;

    @JsonProperty("location")
    private SendMessageRequestLocation location;

    @JsonProperty("reaction")
    private SendMessageRequestReaction reaction;

    @JsonProperty("recipient")
    private String recipient;

    @JsonProperty("reply_to_wamid")
    private String replyToWamid;

    @JsonProperty("sticker")
    private MediaAttachmentRef sticker;

    @JsonProperty("template")
    private Map<String, Object> template;

    @JsonProperty("text")
    private SendMessageRequestText text;

    @JsonProperty("to")
    private String to;

    @JsonProperty("type")
    private String type;

    @JsonProperty("video")
    private MediaAttachmentRef video;

    public MediaAttachmentRef getAudio() {
        return this.audio;
    }

    public SendMessageRequest setAudio(MediaAttachmentRef audio) {
        this.audio = audio;
        return this;
    }

    public List<Map<String, Object>> getContacts() {
        return this.contacts;
    }

    public SendMessageRequest setContacts(List<Map<String, Object>> contacts) {
        this.contacts = contacts;
        return this;
    }

    public MediaAttachmentRef getDocument() {
        return this.document;
    }

    public SendMessageRequest setDocument(MediaAttachmentRef document) {
        this.document = document;
        return this;
    }

    public MediaAttachmentRef getImage() {
        return this.image;
    }

    public SendMessageRequest setImage(MediaAttachmentRef image) {
        this.image = image;
        return this;
    }

    public Map<String, Object> getInteractive() {
        return this.interactive;
    }

    public SendMessageRequest setInteractive(Map<String, Object> interactive) {
        this.interactive = interactive;
        return this;
    }

    public SendMessageRequestLocation getLocation() {
        return this.location;
    }

    public SendMessageRequest setLocation(SendMessageRequestLocation location) {
        this.location = location;
        return this;
    }

    public SendMessageRequestReaction getReaction() {
        return this.reaction;
    }

    public SendMessageRequest setReaction(SendMessageRequestReaction reaction) {
        this.reaction = reaction;
        return this;
    }

    public String getRecipient() {
        return this.recipient;
    }

    public SendMessageRequest setRecipient(String recipient) {
        this.recipient = recipient;
        return this;
    }

    public String getReplyToWamid() {
        return this.replyToWamid;
    }

    public SendMessageRequest setReplyToWamid(String replyToWamid) {
        this.replyToWamid = replyToWamid;
        return this;
    }

    public MediaAttachmentRef getSticker() {
        return this.sticker;
    }

    public SendMessageRequest setSticker(MediaAttachmentRef sticker) {
        this.sticker = sticker;
        return this;
    }

    public Map<String, Object> getTemplate() {
        return this.template;
    }

    public SendMessageRequest setTemplate(Map<String, Object> template) {
        this.template = template;
        return this;
    }

    public SendMessageRequestText getText() {
        return this.text;
    }

    public SendMessageRequest setText(SendMessageRequestText text) {
        this.text = text;
        return this;
    }

    public String getTo() {
        return this.to;
    }

    public SendMessageRequest setTo(String to) {
        this.to = to;
        return this;
    }

    public String getType() {
        return this.type;
    }

    public SendMessageRequest setType(String type) {
        this.type = type;
        return this;
    }

    public MediaAttachmentRef getVideo() {
        return this.video;
    }

    public SendMessageRequest setVideo(MediaAttachmentRef video) {
        this.video = video;
        return this;
    }
}
