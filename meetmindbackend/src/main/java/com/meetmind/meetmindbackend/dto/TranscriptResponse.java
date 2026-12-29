package com.meetmind.meetmindbackend.dto;

import java.time.LocalDateTime;
import java.util.List;

public class TranscriptResponse {

    private Long id;
    private Long meetingId;
    private Long recordingId;
    private String language;
    private String content;
    private List<TranscriptSegmentDTO> segments;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public TranscriptResponse(Long id, Long meetingId, Long recordingId,
            String language, String content,
            List<TranscriptSegmentDTO> segments, String status,
            LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.id = id;
        this.meetingId = meetingId;
        this.recordingId = recordingId;
        this.language = language;
        this.content = content;
        this.segments = segments;
        this.status = status;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getId() { return id; }
    public Long getMeetingId() { return meetingId; }
    public Long getRecordingId() { return recordingId; }
    public String getLanguage() { return language; }
    public String getContent() { return content; }
    public List<TranscriptSegmentDTO> getSegments() { return segments; }
    public String getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}