package com.meetmind.meetmindbackend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_settings")
public class UserSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private Long userId;

    private boolean emailNotifications = true;
    private boolean meetingReminders = true;
    private boolean taskNotifications = true;

    private String theme = "Light";
    private String language = "English";

    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    public void updateTimestamp() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public boolean isEmailNotifications() { return emailNotifications; }
    public void setEmailNotifications(boolean emailNotifications) {
        this.emailNotifications = emailNotifications;
    }

    public boolean isMeetingReminders() { return meetingReminders; }
    public void setMeetingReminders(boolean meetingReminders) {
        this.meetingReminders = meetingReminders;
    }

    public boolean isTaskNotifications() { return taskNotifications; }
    public void setTaskNotifications(boolean taskNotifications) {
        this.taskNotifications = taskNotifications;
    }

    public String getTheme() { return theme; }
    public void setTheme(String theme) { this.theme = theme; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
}