package com.meetmind.meetmindbackend.dto;

import java.time.LocalDateTime;
import java.util.List;

public class SummaryResponse {

    private Long id;
    private Long meetingId;
    private Long transcriptId;
    private String overview;
    private String detailedSummary;
    private List<String> keyPoints;
    private List<String> decisions;
    private List<String> topics;
    private String sentiment;
    private LocalDateTime createdAt;

    public SummaryResponse(
            Long id,
            Long meetingId,
            Long transcriptId,
            String overview,
            String detailedSummary,
            List<String> keyPoints,
            List<String> decisions,
            List<String> topics,
            String sentiment,
            LocalDateTime createdAt) {

        this.id = id;
        this.meetingId = meetingId;
        this.transcriptId = transcriptId;
        this.overview = overview;
        this.detailedSummary = detailedSummary;
        this.keyPoints = keyPoints;
        this.decisions = decisions;
        this.topics = topics;
        this.sentiment = sentiment;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public Long getMeetingId() { return meetingId; }
    public Long getTranscriptId() { return transcriptId; }
    public String getOverview() { return overview; }
    public String getDetailedSummary() { return detailedSummary; }
    public List<String> getKeyPoints() { return keyPoints; }
    public List<String> getDecisions() { return decisions; }
    public List<String> getTopics() { return topics; }
    public String getSentiment() { return sentiment; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}