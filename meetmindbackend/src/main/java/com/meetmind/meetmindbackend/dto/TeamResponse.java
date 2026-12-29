package com.meetmind.meetmindbackend.dto;

import java.time.LocalDateTime;
import java.util.List;

public class TeamResponse {

    private Long id;
    private String name;
    private String description;
    private Long createdByUserId;
    private List<Long> memberIds;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public TeamResponse(
            Long id,
            String name,
            String description,
            Long createdByUserId,
            List<Long> memberIds,
            LocalDateTime createdAt,
            LocalDateTime updatedAt) {

        this.id = id;
        this.name = name;
        this.description = description;
        this.createdByUserId = createdByUserId;
        this.memberIds = memberIds;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public Long getCreatedByUserId() { return createdByUserId; }
    public List<Long> getMemberIds() { return memberIds; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}