package com.meetmind.meetmindbackend.dto;

import java.time.LocalDateTime;

public class UserSettingsResponse {

    private Long id;
    private Long userId;
    private boolean emailNotifications;
    private boolean meetingReminders;
    private boolean taskNotifications;
    private String theme;
    private String language;
    private LocalDateTime updatedAt;

    public UserSettingsResponse(Long id, Long userId,
            boolean emailNotifications, boolean meetingReminders,
            boolean taskNotifications, String theme, String language,
            LocalDateTime updatedAt) {
        this.id = id;
        this.userId = userId;
        this.emailNotifications = emailNotifications;
        this.meetingReminders = meetingReminders;
        this.taskNotifications = taskNotifications;
        this.theme = theme;
        this.language = language;
        this.updatedAt = updatedAt;
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public boolean isEmailNotifications() { return emailNotifications; }
    public boolean isMeetingReminders() { return meetingReminders; }
    public boolean isTaskNotifications() { return taskNotifications; }
    public String getTheme() { return theme; }
    public String getLanguage() { return language; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}