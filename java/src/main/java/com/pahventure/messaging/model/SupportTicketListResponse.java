// Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
package com.pahventure.messaging.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class SupportTicketListResponse {
    @JsonProperty("tickets")
    private List<SupportTicket> tickets;

    public List<SupportTicket> getTickets() {
        return this.tickets;
    }

    public SupportTicketListResponse setTickets(List<SupportTicket> tickets) {
        this.tickets = tickets;
        return this;
    }
}
