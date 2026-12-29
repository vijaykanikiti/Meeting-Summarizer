package com.meetmind.meetmindbackend.dto;

import java.time.LocalDateTime;

public class DiscussionResponse {

    private Long id;
    private Long meetingId;
    private Long createdByUserId;
    private String title;
    private String content;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public DiscussionResponse(
            Long id,
            Long meetingId,
            Long createdByUserId,
            String title,
            String content,
            LocalDateTime createdAt,
            LocalDateTime updatedAt) {

        this.id = id;
        this.meetingId = meetingId;
        this.createdByUserId = createdByUserId;
        this.title = title;
        this.content = content;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getId() { return id; }
    public Long getMeetingId() { return meetingId; }
    public Long getCreatedByUserId() { return createdByUserId; }
    public String getTitle() { return title; }
    public String getContent() { return content; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}