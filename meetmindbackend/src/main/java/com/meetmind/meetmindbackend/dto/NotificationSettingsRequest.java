package com.meetmind.meetmindbackend.dto;

public class NotificationSettingsRequest {

    private boolean emailNotifications;
    private boolean meetingReminders;
    private boolean taskNotifications;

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
}