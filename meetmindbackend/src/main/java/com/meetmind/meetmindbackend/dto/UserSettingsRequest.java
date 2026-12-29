package com.meetmind.meetmindbackend.dto;

public class UserSettingsRequest {

    private boolean emailNotifications;
    private boolean meetingReminders;
    private boolean taskNotifications;
    private String theme;
    private String language;

    public boolean isEmailNotifications() { return emailNotifications; }
    public void setEmailNotifications(boolean value) {
        this.emailNotifications = value;
    }

    public boolean isMeetingReminders() { return meetingReminders; }
    public void setMeetingReminders(boolean value) {
        this.meetingReminders = value;
    }

    public boolean isTaskNotifications() { return taskNotifications; }
    public void setTaskNotifications(boolean value) {
        this.taskNotifications = value;
    }

    public String getTheme() { return theme; }
    public void setTheme(String theme) { this.theme = theme; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }
}