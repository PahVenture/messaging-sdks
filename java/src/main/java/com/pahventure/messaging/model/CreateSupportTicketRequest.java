// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CreateSupportTicketRequest {
    @JsonProperty("client_name")
    private String clientName;

    @JsonProperty("conversation_id")
    private String conversationId;

    @JsonProperty("cursor_seq")
    private Long cursorSeq;

    @JsonProperty("description")
    private String description;

    @JsonProperty("file_id")
    private String fileId;

    @JsonProperty("file_ids")
    private List<String> fileIds;

    @JsonProperty("idempotency_key")
    private String idempotencyKey;

    @JsonProperty("impact")
    private String impact;

    @JsonProperty("incident_timestamp")
    private String incidentTimestamp;

    @JsonProperty("mcp_tool")
    private String mcpTool;

    @JsonProperty("message_id")
    private String messageId;

    @JsonProperty("meta_error_code")
    private Long metaErrorCode;

    @JsonProperty("meta_error_message")
    private String metaErrorMessage;

    @JsonProperty("phone_number_id")
    private String phoneNumberId;

    @JsonProperty("pqr_type")
    private String pqrType;

    @JsonProperty("priority")
    private String priority;

    @JsonProperty("severity")
    private String severity;

    @JsonProperty("template_name")
    private String templateName;

    @JsonProperty("title")
    private String title;

    @JsonProperty("wamid")
    private String wamid;

    public String getClientName() {
        return this.clientName;
    }

    public CreateSupportTicketRequest setClientName(String clientName) {
        this.clientName = clientName;
        return this;
    }

    public String getConversationId() {
        return this.conversationId;
    }

    public CreateSupportTicketRequest setConversationId(String conversationId) {
        this.conversationId = conversationId;
        return this;
    }

    public Long getCursorSeq() {
        return this.cursorSeq;
    }

    public CreateSupportTicketRequest setCursorSeq(Long cursorSeq) {
        this.cursorSeq = cursorSeq;
        return this;
    }

    public String getDescription() {
        return this.description;
    }

    public CreateSupportTicketRequest setDescription(String description) {
        this.description = description;
        return this;
    }

    public String getFileId() {
        return this.fileId;
    }

    public CreateSupportTicketRequest setFileId(String fileId) {
        this.fileId = fileId;
        return this;
    }

    public List<String> getFileIds() {
        return this.fileIds;
    }

    public CreateSupportTicketRequest setFileIds(List<String> fileIds) {
        this.fileIds = fileIds;
        return this;
    }

    public String getIdempotencyKey() {
        return this.idempotencyKey;
    }

    public CreateSupportTicketRequest setIdempotencyKey(String idempotencyKey) {
        this.idempotencyKey = idempotencyKey;
        return this;
    }

    public String getImpact() {
        return this.impact;
    }

    public CreateSupportTicketRequest setImpact(String impact) {
        this.impact = impact;
        return this;
    }

    public String getIncidentTimestamp() {
        return this.incidentTimestamp;
    }

    public CreateSupportTicketRequest setIncidentTimestamp(String incidentTimestamp) {
        this.incidentTimestamp = incidentTimestamp;
        return this;
    }

    public String getMcpTool() {
        return this.mcpTool;
    }

    public CreateSupportTicketRequest setMcpTool(String mcpTool) {
        this.mcpTool = mcpTool;
        return this;
    }

    public String getMessageId() {
        return this.messageId;
    }

    public CreateSupportTicketRequest setMessageId(String messageId) {
        this.messageId = messageId;
        return this;
    }

    public Long getMetaErrorCode() {
        return this.metaErrorCode;
    }

    public CreateSupportTicketRequest setMetaErrorCode(Long metaErrorCode) {
        this.metaErrorCode = metaErrorCode;
        return this;
    }

    public String getMetaErrorMessage() {
        return this.metaErrorMessage;
    }

    public CreateSupportTicketRequest setMetaErrorMessage(String metaErrorMessage) {
        this.metaErrorMessage = metaErrorMessage;
        return this;
    }

    public String getPhoneNumberId() {
        return this.phoneNumberId;
    }

    public CreateSupportTicketRequest setPhoneNumberId(String phoneNumberId) {
        this.phoneNumberId = phoneNumberId;
        return this;
    }

    public String getPqrType() {
        return this.pqrType;
    }

    public CreateSupportTicketRequest setPqrType(String pqrType) {
        this.pqrType = pqrType;
        return this;
    }

    public String getPriority() {
        return this.priority;
    }

    public CreateSupportTicketRequest setPriority(String priority) {
        this.priority = priority;
        return this;
    }

    public String getSeverity() {
        return this.severity;
    }

    public CreateSupportTicketRequest setSeverity(String severity) {
        this.severity = severity;
        return this;
    }

    public String getTemplateName() {
        return this.templateName;
    }

    public CreateSupportTicketRequest setTemplateName(String templateName) {
        this.templateName = templateName;
        return this;
    }

    public String getTitle() {
        return this.title;
    }

    public CreateSupportTicketRequest setTitle(String title) {
        this.title = title;
        return this;
    }

    public String getWamid() {
        return this.wamid;
    }

    public CreateSupportTicketRequest setWamid(String wamid) {
        this.wamid = wamid;
        return this;
    }
}
