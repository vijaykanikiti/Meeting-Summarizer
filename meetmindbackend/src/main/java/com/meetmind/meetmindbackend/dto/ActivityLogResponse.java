package com.meetmind.meetmindbackend.dto;

import java.time.LocalDateTime;

public class ActivityLogResponse {

    private Long id;
    private Long userId;
    private String userName;
    private String action;
    private String description;
    private String module;
    private LocalDateTime createdAt;

    public ActivityLogResponse(Long id, Long userId, String userName,
            String action, String description, String module,
            LocalDateTime createdAt) {
        this.id = id;
        this.userId = userId;
        this.userName = userName;
        this.action = action;
        this.description = description;
        this.module = module;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public String getUserName() { return userName; }
    public String getAction() { return action; }
    public String getDescription() { return description; }
    public String getModule() { return module; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}