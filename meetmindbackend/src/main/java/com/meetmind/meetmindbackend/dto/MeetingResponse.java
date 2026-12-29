
package com.meetmind.meetmindbackend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

import com.meetmind.meetmindbackend.entity.Meeting;

public class MeetingResponse {

    private Long id;
    private String title;
    private String description;
    private LocalDate meetingDate;
    private LocalTime meetingTime;
    private String meetingType;
    private Integer participants;
    private List<String> participantNames;
    private String agenda;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public MeetingResponse(Meeting meeting) {
        this.id = meeting.getId();
        this.title = meeting.getTitle();
        this.description = meeting.getDescription();
        this.meetingDate = meeting.getMeetingDate();
        this.meetingTime = meeting.getMeetingTime();
        this.meetingType = meeting.getMeetingType();
        this.participants = meeting.getParticipants();
        this.participantNames = meeting.getParticipantNames();
        this.agenda = meeting.getAgenda();
        this.status = meeting.getStatus();
        this.createdAt = meeting.getCreatedAt();
        this.updatedAt = meeting.getUpdatedAt();
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public LocalDate getMeetingDate() {
        return meetingDate;
    }

    public LocalTime getMeetingTime() {
        return meetingTime;
    }

    public String getMeetingType() {
        return meetingType;
    }

    public Integer getParticipants() {
        return participants;
    }

    public List<String> getParticipantNames() {
        return participantNames;
    }

    public String getAgenda() {
        return agenda;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
