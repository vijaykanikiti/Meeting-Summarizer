package com.meetmind.meetmindbackend.dto;

public class AdminAnalyticsResponse {

    private long totalUsers;
    private long activeUsers;
    private long inactiveUsers;
    private long totalMeetings;
    private long scheduledMeetings;
    private long completedMeetings;
    private long totalRecordings;
    private long totalSummaries;
    private long totalActionItems;
    private long completedActionItems;
    private long pendingActionItems;

    public AdminAnalyticsResponse(
            long totalUsers, long activeUsers, long inactiveUsers,
            long totalMeetings, long scheduledMeetings,
            long completedMeetings, long totalRecordings,
            long totalSummaries, long totalActionItems,
            long completedActionItems, long pendingActionItems) {
        this.totalUsers = totalUsers;
        this.activeUsers = activeUsers;
        this.inactiveUsers = inactiveUsers;
        this.totalMeetings = totalMeetings;
        this.scheduledMeetings = scheduledMeetings;
        this.completedMeetings = completedMeetings;
        this.totalRecordings = totalRecordings;
        this.totalSummaries = totalSummaries;
        this.totalActionItems = totalActionItems;
        this.completedActionItems = completedActionItems;
        this.pendingActionItems = pendingActionItems;
    }

    public long getTotalUsers() { return totalUsers; }
    public long getActiveUsers() { return activeUsers; }
    public long getInactiveUsers() { return inactiveUsers; }
    public long getTotalMeetings() { return totalMeetings; }
    public long getScheduledMeetings() { return scheduledMeetings; }
    public long getCompletedMeetings() { return completedMeetings; }
    public long getTotalRecordings() { return totalRecordings; }
    public long getTotalSummaries() { return totalSummaries; }
    public long getTotalActionItems() { return totalActionItems; }
    public long getCompletedActionItems() { return completedActionItems; }
    public long getPendingActionItems() { return pendingActionItems; }
}