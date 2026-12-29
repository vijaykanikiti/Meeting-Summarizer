package com.meetmind.meetmindbackend.controller;

import com.meetmind.meetmindbackend.service.AnalyticsService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = "http://localhost:5173")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    // Admin overview
    @GetMapping("/admin/overview")
    public ResponseEntity<?> getAdminOverview() {
        return ResponseEntity.ok(
                analyticsService.getAdminOverview());
    }

    // User statistics
    @GetMapping("/admin/users")
    public ResponseEntity<?> getUserAnalytics() {
        return ResponseEntity.ok(
                analyticsService.getUserAnalytics());
    }

    // Meeting statistics
    @GetMapping("/admin/meetings")
    public ResponseEntity<?> getMeetingAnalytics() {
        return ResponseEntity.ok(
                analyticsService.getMeetingAnalytics());
    }

    // Recording statistics
    @GetMapping("/admin/recordings")
    public ResponseEntity<?> getRecordingAnalytics() {
        return ResponseEntity.ok(
                analyticsService.getRecordingAnalytics());
    }

    // Summary statistics
    @GetMapping("/admin/summaries")
    public ResponseEntity<?> getSummaryAnalytics() {
        return ResponseEntity.ok(
                analyticsService.getSummaryAnalytics());
    }

    // Organizer overview
    @GetMapping("/organizer/{userId}/overview")
    public ResponseEntity<?> getOrganizerOverview(
            @PathVariable Long userId) {
        try {
            return ResponseEntity.ok(
                    analyticsService.getOrganizerOverview(userId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Organizer meeting statistics
    @GetMapping("/organizer/{userId}/meetings")
    public ResponseEntity<?> getOrganizerMeetings(
            @PathVariable Long userId) {
        try {
            return ResponseEntity.ok(
                    analyticsService.getOrganizerMeetings(userId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Organizer task statistics
    @GetMapping("/organizer/{userId}/tasks")
    public ResponseEntity<?> getOrganizerTasks(
            @PathVariable Long userId) {
        try {
            return ResponseEntity.ok(
                    analyticsService.getOrganizerTasks(userId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}