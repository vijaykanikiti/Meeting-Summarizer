package com.meetmind.meetmindbackend.controller;

import com.meetmind.meetmindbackend.dto.SummaryRequest;
import com.meetmind.meetmindbackend.dto.SummaryResponse;
import com.meetmind.meetmindbackend.service.MeetingSummaryService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/summaries")
@CrossOrigin(origins = "http://localhost:5173")
public class MeetingSummaryController {

    private final MeetingSummaryService summaryService;

    public MeetingSummaryController(
            MeetingSummaryService summaryService) {
        this.summaryService = summaryService;
    }

    @PostMapping
    public SummaryResponse createSummary(
            @RequestBody SummaryRequest request) {
        return summaryService.createSummary(request);
    }

    @GetMapping
    public List<SummaryResponse> getAllSummaries() {
        return summaryService.getAllSummaries();
    }

    @GetMapping("/{id}")
    public SummaryResponse getSummaryById(@PathVariable Long id) {
        return summaryService.getSummaryById(id);
    }

    @GetMapping("/meeting/{meetingId}")
    public List<SummaryResponse> getSummariesByMeeting(
            @PathVariable Long meetingId) {
        return summaryService.getSummariesByMeeting(meetingId);
    }

    @GetMapping("/transcript/{transcriptId}")
    public List<SummaryResponse> getSummariesByTranscript(
            @PathVariable Long transcriptId) {
        return summaryService.getSummariesByTranscript(transcriptId);
    }

    @GetMapping("/search")
    public List<SummaryResponse> searchSummaries(
            @RequestParam String keyword) {
        return summaryService.searchSummaries(keyword);
    }

    @PutMapping("/{id}")
    public SummaryResponse updateSummary(
            @PathVariable Long id,
            @RequestBody SummaryRequest request) {
        return summaryService.updateSummary(id, request);
    }

    @DeleteMapping("/{id}")
    public String deleteSummary(@PathVariable Long id) {
        summaryService.deleteSummary(id);
        return "Summary deleted successfully";
    }
}