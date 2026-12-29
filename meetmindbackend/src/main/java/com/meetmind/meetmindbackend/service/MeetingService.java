
package com.meetmind.meetmindbackend.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.meetmind.meetmindbackend.dto.MeetingRequest;
import com.meetmind.meetmindbackend.dto.MeetingResponse;
import com.meetmind.meetmindbackend.entity.Meeting;
import com.meetmind.meetmindbackend.repository.MeetingRepository;

@Service
public class MeetingService {

    private final MeetingRepository meetingRepository;

    public MeetingService(MeetingRepository meetingRepository) {
        this.meetingRepository = meetingRepository;
    }

    // Create Meeting
    public MeetingResponse createMeeting(MeetingRequest request) {

        validateMeeting(request);

        Meeting meeting = new Meeting();

        meeting.setTitle(request.getTitle().trim());
        meeting.setDescription(request.getDescription());
        meeting.setMeetingDate(request.getMeetingDate());
        meeting.setMeetingTime(request.getMeetingTime());
        meeting.setMeetingType(request.getMeetingType());
        meeting.setParticipantNames(cleanNames(request.getParticipantNames()));
        meeting.setAgenda(request.getAgenda());
        
        meeting.setCreatedByUserId(request.getCreatedByUserId());
        
        meeting.setStatus(
            request.getStatus() == null || request.getStatus().isBlank()
                ? "Scheduled"
                : request.getStatus()
        );

        meeting.setParticipants(meeting.getParticipantNames().size());

        Meeting savedMeeting = meetingRepository.save(meeting);

        return new MeetingResponse(savedMeeting);
    }

    // Get All Meetings
    public List<MeetingResponse> getAllMeetings() {

        return meetingRepository.findAll()
                .stream()
                .map(MeetingResponse::new)
                .toList();
    }

    // Get Meeting By ID
    public MeetingResponse getMeetingById(Long id) {

        Meeting meeting = findMeeting(id);

        return new MeetingResponse(meeting);
    }

    // Update Meeting
    public MeetingResponse updateMeeting(Long id, MeetingRequest request) {

        validateMeeting(request);

        Meeting meeting = findMeeting(id);

        meeting.setTitle(request.getTitle().trim());
        meeting.setDescription(request.getDescription());
        meeting.setMeetingDate(request.getMeetingDate());
        meeting.setMeetingTime(request.getMeetingTime());
        meeting.setMeetingType(request.getMeetingType());
        meeting.setParticipantNames(cleanNames(request.getParticipantNames()));
        meeting.setParticipants(meeting.getParticipantNames().size());
        meeting.setAgenda(request.getAgenda());

        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            meeting.setStatus(request.getStatus());
        }

        Meeting updatedMeeting = meetingRepository.save(meeting);

        return new MeetingResponse(updatedMeeting);
    }

    // Delete Meeting
    public void deleteMeeting(Long id) {

        Meeting meeting = findMeeting(id);

        meetingRepository.delete(meeting);
    }

    // Search Meetings
    public List<MeetingResponse> searchMeetings(String keyword) {

        return meetingRepository
                .findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(
                    keyword, keyword
                )
                .stream()
                .map(MeetingResponse::new)
                .toList();
    }

    // Filter Meetings By Status
    public List<MeetingResponse> getMeetingsByStatus(String status) {

        return meetingRepository.findByStatusIgnoreCase(status)
                .stream()
                .map(MeetingResponse::new)
                .toList();
    }

    // Find Meeting
    private Meeting findMeeting(Long id) {

        return meetingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Meeting not found with ID: " + id
                ));
    }

    // Validate Meeting
    private void validateMeeting(MeetingRequest request) {

        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Meeting title is required"
            );
        }

        if (request.getMeetingDate() == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Meeting date is required"
            );
        }

        if (request.getMeetingTime() == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Meeting time is required"
            );
        }

        if (request.getMeetingType() == null || request.getMeetingType().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Meeting type is required"
            );
        }
    }

    // Clean Participant Names
    private List<String> cleanNames(List<String> names) {

        if (names == null) {
            return new ArrayList<>();
        }

        return names.stream()
                .filter(name -> name != null && !name.isBlank())
                .map(String::trim)
                .distinct()
                .toList();
    }
}
