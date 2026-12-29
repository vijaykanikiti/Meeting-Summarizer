package com.meetmind.meetmindbackend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class ActionItemResponse {

    private Long id;
    private Long meetingId;
    private Long assignedToUserId;
    private String title;
    private String description;
    private LocalDate dueDate;
    private String priority;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public ActionItemResponse(
            Long id,
            Long meetingId,
            Long assignedToUserId,
            String title,
            String description,
            LocalDate dueDate,
            String priority,
            String status,
            LocalDateTime createdAt,
            LocalDateTime updatedAt) {

        this.id = id;
        this.meetingId = meetingId;
        this.assignedToUserId = assignedToUserId;
        this.title = title;
        this.description = description;
        this.dueDate = dueDate;
        this.priority = priority;
        this.status = status;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getId() { return id; }
    public Long getMeetingId() { return meetingId; }
    public Long getAssignedToUserId() { return assignedToUserId; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public LocalDate getDueDate() { return dueDate; }
    public String getPriority() { return priority; }
    public String getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}