
package com.meetmind.meetmindbackend.dto;

import java.time.LocalDateTime;

import com.meetmind.meetmindbackend.entity.Recording;

public class RecordingResponse {

    private Long id;
    private String fileName;
    private String fileType;
    private String mimeType;
    private Long fileSize;
    private Long meetingId;
    private String description;
    private String status;
    private LocalDateTime uploadedAt;

    public RecordingResponse(Recording recording) {
        this.id = recording.getId();
        this.fileName = recording.getFileName();
        this.fileType = recording.getFileType();
        this.mimeType = recording.getMimeType();
        this.fileSize = recording.getFileSize();
        this.meetingId = recording.getMeetingId();
        this.description = recording.getDescription();
        this.status = recording.getStatus();
        this.uploadedAt = recording.getUploadedAt();
    }

    public Long getId() {
        return id;
    }

    public String getFileName() {
        return fileName;
    }

    public String getFileType() {
        return fileType;
    }

    public String getMimeType() {
        return mimeType;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public Long getMeetingId() {
        return meetingId;
    }

    public String getDescription() {
        return description;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }
}
