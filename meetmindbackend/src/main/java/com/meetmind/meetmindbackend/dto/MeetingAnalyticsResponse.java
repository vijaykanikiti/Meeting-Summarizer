package com.meetmind.meetmindbackend.dto;

public class MeetingAnalyticsResponse {

    private long totalMeetings;
    private long scheduledMeetings;
    private long completedMeetings;
    private long cancelledMeetings;

    public MeetingAnalyticsResponse(long totalMeetings,
            long scheduledMeetings, long completedMeetings,
            long cancelledMeetings) {
        this.totalMeetings = totalMeetings;
        this.scheduledMeetings = scheduledMeetings;
        this.completedMeetings = completedMeetings;
        this.cancelledMeetings = cancelledMeetings;
    }

    public long getTotalMeetings() { return totalMeetings; }
    public long getScheduledMeetings() { return scheduledMeetings; }
    public long getCompletedMeetings() { return completedMeetings; }
    public long getCancelledMeetings() { return cancelledMeetings; }
}