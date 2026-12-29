package com.meetmind.meetmindbackend.controller;

import com.meetmind.meetmindbackend.dto.CommentRequest;
import com.meetmind.meetmindbackend.dto.CommentResponse;
import com.meetmind.meetmindbackend.service.CommentService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/comments")
@CrossOrigin(origins = "http://localhost:5173")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    @PostMapping
    public CommentResponse createComment(
            @RequestBody CommentRequest request) {
        return commentService.createComment(request);
    }

    @GetMapping("/discussion/{discussionId}")
    public List<CommentResponse> getByDiscussion(
            @PathVariable Long discussionId) {
        return commentService.getByDiscussion(discussionId);
    }

    @GetMapping("/{id}")
    public CommentResponse getCommentById(@PathVariable Long id) {
        return commentService.getCommentById(id);
    }

    @PutMapping("/{id}")
    public CommentResponse updateComment(
            @PathVariable Long id,
            @RequestBody CommentRequest request) {
        return commentService.updateComment(id, request);
    }

    @DeleteMapping("/{id}")
    public String deleteComment(@PathVariable Long id) {
        commentService.deleteComment(id);
        return "Comment deleted successfully";
    }
}