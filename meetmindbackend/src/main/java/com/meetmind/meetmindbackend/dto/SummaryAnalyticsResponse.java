package com.meetmind.meetmindbackend.dto;

public class SummaryAnalyticsResponse {

    private long totalSummaries;

    public SummaryAnalyticsResponse(long totalSummaries) {
        this.totalSummaries = totalSummaries;
    }

    public long getTotalSummaries() {
        return totalSummaries;
    }
}