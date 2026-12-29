package com.meetmind.meetmindbackend.dto;

public class RecordingAnalyticsResponse {

    private long totalRecordings;
    private long pendingRecordings;
    private long processingRecordings;
    private long completedRecordings;
    private long failedRecordings;

    public RecordingAnalyticsResponse(long totalRecordings,
            long pendingRecordings, long processingRecordings,
            long completedRecordings, long failedRecordings) {
        this.totalRecordings = totalRecordings;
        this.pendingRecordings = pendingRecordings;
        this.processingRecordings = processingRecordings;
        this.completedRecordings = completedRecordings;
        this.failedRecordings = failedRecordings;
    }

    public long getTotalRecordings() { return totalRecordings; }
    public long getPendingRecordings() { return pendingRecordings; }
    public long getProcessingRecordings() { return processingRecordings; }
    public long getCompletedRecordings() { return completedRecordings; }
    public long getFailedRecordings() { return failedRecordings; }
}