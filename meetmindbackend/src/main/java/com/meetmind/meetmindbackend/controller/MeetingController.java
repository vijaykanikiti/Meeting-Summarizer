
package com.meetmind.meetmindbackend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.meetmind.meetmindbackend.dto.MeetingRequest;
import com.meetmind.meetmindbackend.dto.MeetingResponse;
import com.meetmind.meetmindbackend.service.MeetingService;

@RestController
@RequestMapping("/api/meetings")
@CrossOrigin(origins = "http://localhost:5173")
public class MeetingController {

    private final MeetingService meetingService;

    public MeetingController(MeetingService meetingService) {
        this.meetingService = meetingService;
    }

    // Create Meeting API
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MeetingResponse createMeeting(
            @RequestBody MeetingRequest request) {

        return meetingService.createMeeting(request);
    }

    // Get All Meetings API
    @GetMapping
    public List<MeetingResponse> getAllMeetings() {

        return meetingService.getAllMeetings();
    }

    // Get Meeting By ID API
    @GetMapping("/{id}")
    public MeetingResponse getMeetingById(
            @PathVariable Long id) {

        return meetingService.getMeetingById(id);
    }

    // Update Meeting API
    @PutMapping("/{id}")
    public MeetingResponse updateMeeting(
            @PathVariable Long id,
            @RequestBody MeetingRequest request) {

        return meetingService.updateMeeting(id, request);
    }

    // Delete Meeting API
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMeeting(@PathVariable Long id) {

        meetingService.deleteMeeting(id);
    }

    // Search Meetings API
    @GetMapping("/search")
    public List<MeetingResponse> searchMeetings(
            @RequestParam String keyword) {

        return meetingService.searchMeetings(keyword);
    }

    // Filter Meetings By Status API
    @GetMapping("/status/{status}")
    public List<MeetingResponse> getMeetingsByStatus(
            @PathVariable String status) {

        return meetingService.getMeetingsByStatus(status);
    }
}
