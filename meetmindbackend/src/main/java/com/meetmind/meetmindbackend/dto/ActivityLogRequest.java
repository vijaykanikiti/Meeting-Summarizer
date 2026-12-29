package com.meetmind.meetmindbackend.dto;

public class ActivityLogRequest {

    private Long userId;
    private String action;
    private String description;
    private String module;

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }

    public String getDescription() { return description; }
    public void setDescription(String description) {
        this.description = description;
    }

    public String getModule() { return module; }
    public void setModule(String module) { this.module = module; }
}