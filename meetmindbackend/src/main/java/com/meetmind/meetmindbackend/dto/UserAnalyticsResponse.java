package com.meetmind.meetmindbackend.dto;

public class UserAnalyticsResponse {

    private long totalUsers;
    private long adminUsers;
    private long organizerUsers;
    private long memberUsers;
    private long activeUsers;
    private long inactiveUsers;

    public UserAnalyticsResponse(long totalUsers, long adminUsers,
            long organizerUsers, long memberUsers,
            long activeUsers, long inactiveUsers) {
        this.totalUsers = totalUsers;
        this.adminUsers = adminUsers;
        this.organizerUsers = organizerUsers;
        this.memberUsers = memberUsers;
        this.activeUsers = activeUsers;
        this.inactiveUsers = inactiveUsers;
    }

    public long getTotalUsers() { return totalUsers; }
    public long getAdminUsers() { return adminUsers; }
    public long getOrganizerUsers() { return organizerUsers; }
    public long getMemberUsers() { return memberUsers; }
    public long getActiveUsers() { return activeUsers; }
    public long getInactiveUsers() { return inactiveUsers; }
}