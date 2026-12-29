package com.meetmind.meetmindbackend.dto;

import java.util.List;

public class TranscriptRequest {

    private Long meetingId;
    private Long recordingId;
    private String language;
    private String content;
    private List<TranscriptSegmentDTO> segments;
    private String status;

    public Long getMeetingId() {
        return meetingId;
    }

    public void setMeetingId(Long meetingId) {
        this.meetingId = meetingId;
    }

    public Long getRecordingId() {
        return recordingId;
    }

    public void setRecordingId(Long recordingId) {
        this.recordingId = recordingId;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public List<TranscriptSegmentDTO> getSegments() {
        return segments;
    }

    public void setSegments(List<TranscriptSegmentDTO> segments) {
        this.segments = segments;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}