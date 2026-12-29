package com.meetmind.meetmindbackend.controller;

import com.meetmind.meetmindbackend.dto.DiscussionRequest;
import com.meetmind.meetmindbackend.dto.DiscussionResponse;
import com.meetmind.meetmindbackend.service.DiscussionService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/discussions")
@CrossOrigin(origins = "http://localhost:5173")
public class DiscussionController {

    private final DiscussionService discussionService;

    public DiscussionController(DiscussionService discussionService) {
        this.discussionService = discussionService;
    }

    @PostMapping
    public DiscussionResponse createDiscussion(
            @RequestBody DiscussionRequest request) {
        return discussionService.createDiscussion(request);
    }

    @GetMapping
    public List<DiscussionResponse> getAllDiscussions() {
        return discussionService.getAllDiscussions();
    }

    @GetMapping("/{id}")
    public DiscussionResponse getDiscussionById(
            @PathVariable Long id) {
        return discussionService.getDiscussionById(id);
    }

    @GetMapping("/meeting/{meetingId}")
    public List<DiscussionResponse> getByMeeting(
            @PathVariable Long meetingId) {
        return discussionService.getByMeeting(meetingId);
    }

    @GetMapping("/user/{userId}")
    public List<DiscussionResponse> getByUser(
            @PathVariable Long userId) {
        return discussionService.getByUser(userId);
    }

    @GetMapping("/search")
    public List<DiscussionResponse> search(
            @RequestParam String keyword) {
        return discussionService.searchDiscussions(keyword);
    }

    @PutMapping("/{id}")
    public DiscussionResponse updateDiscussion(
            @PathVariable Long id,
            @RequestBody DiscussionRequest request) {
        return discussionService.updateDiscussion(id, request);
    }

    @DeleteMapping("/{id}")
    public String deleteDiscussion(@PathVariable Long id) {
        discussionService.deleteDiscussion(id);
        return "Discussion deleted successfully";
    }
}