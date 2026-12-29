package com.meetmind.meetmindbackend.dto;

import java.time.LocalDateTime;

public class ProfileResponse {

    private Long id;
    private String name;
    private String email;
    private String role;
    private String department;
    private String bio;
    private String status;
    private String profilePictureUrl;
    private LocalDateTime createdAt;

    public ProfileResponse(
            Long id,
            String name,
            String email,
            String role,
            String department,
            String bio,
            String status,
            String profilePictureUrl,
            LocalDateTime createdAt) {

        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
        this.department = department;
        this.bio = bio;
        this.status = status;
        this.profilePictureUrl = profilePictureUrl;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getRole() { return role; }
    public String getDepartment() { return department; }
    public String getBio() { return bio; }
    public String getStatus() { return status; }
    public String getProfilePictureUrl() { return profilePictureUrl; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}