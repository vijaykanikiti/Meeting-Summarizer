package com.meetmind.meetmindbackend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "meeting_summaries")
public class MeetingSummary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long meetingId;

    private Long transcriptId;

    @Column(length = 2000)
    private String overview;

    @Lob
    private String detailedSummary;

    @ElementCollection
    @CollectionTable(
        name = "summary_key_points",
        joinColumns = @JoinColumn(name = "summary_id")
    )
    @OrderColumn(name = "point_order")
    @Column(name = "key_point", length = 1000)
    private List<String> keyPoints = new ArrayList<>();

    @ElementCollection
    @CollectionTable(
        name = "summary_decisions",
        joinColumns = @JoinColumn(name = "summary_id")
    )
    @OrderColumn(name = "decision_order")
    @Column(name = "decision", length = 1000)
    private List<String> decisions = new ArrayList<>();

    @ElementCollection
    @CollectionTable(
        name = "summary_topics",
        joinColumns = @JoinColumn(name = "summary_id")
    )
    @OrderColumn(name = "topic_order")
    @Column(name = "topic", length = 500)
    private List<String> topics = new ArrayList<>();

    private String sentiment;

    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public MeetingSummary() {}

    public Long getId() {
        return id;
    }

    public Long getMeetingId() {
        return meetingId;
    }

    public void setMeetingId(Long meetingId) {
        this.meetingId = meetingId;
    }

    public Long getTranscriptId() {
        return transcriptId;
    }

    public void setTranscriptId(Long transcriptId) {
        this.transcriptId = transcriptId;
    }

    public String getOverview() {
        return overview;
    }

    public void setOverview(String overview) {
        this.overview = overview;
    }

    public String getDetailedSummary() {
        return detailedSummary;
    }

    public void setDetailedSummary(String detailedSummary) {
        this.detailedSummary = detailedSummary;
    }

    public List<String> getKeyPoints() {
        return keyPoints;
    }

    public void setKeyPoints(List<String> keyPoints) {
        this.keyPoints = keyPoints;
    }

    public List<String> getDecisions() {
        return decisions;
    }

    public void setDecisions(List<String> decisions) {
        this.decisions = decisions;
    }

    public List<String> getTopics() {
        return topics;
    }

    public void setTopics(List<String> topics) {
        this.topics = topics;
    }

    public String getSentiment() {
        return sentiment;
    }

    public void setSentiment(String sentiment) {
        this.sentiment = sentiment;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}