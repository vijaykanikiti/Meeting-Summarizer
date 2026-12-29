package com.meetmind.meetmindbackend.dto;

public class OrganizerAnalyticsResponse {

    private long totalMeetings;
    private long scheduledMeetings;
    private long completedMeetings;
    private long cancelledMeetings;
    private long totalActionItems;
    private long completedActionItems;
    private long pendingActionItems;

    public OrganizerAnalyticsResponse(long totalMeetings,
            long scheduledMeetings, long completedMeetings,
            long cancelledMeetings, long totalActionItems,
            long completedActionItems, long pendingActionItems) {
        this.totalMeetings = totalMeetings;
        this.scheduledMeetings = scheduledMeetings;
        this.completedMeetings = completedMeetings;
        this.cancelledMeetings = cancelledMeetings;
        this.totalActionItems = totalActionItems;
        this.completedActionItems = completedActionItems;
        this.pendingActionItems = pendingActionItems;
    }

    public long getTotalMeetings() { return totalMeetings; }
    public long getScheduledMeetings() { return scheduledMeetings; }
    public long getCompletedMeetings() { return completedMeetings; }
    public long getCancelledMeetings() { return cancelledMeetings; }
    public long getTotalActionItems() { return totalActionItems; }
    public long getCompletedActionItems() { return completedActionItems; }
    public long getPendingActionItems() { return pendingActionItems; }
}