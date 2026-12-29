package com.meetmind.meetmindbackend.service;

import com.meetmind.meetmindbackend.dto.CommentRequest;
import com.meetmind.meetmindbackend.dto.CommentResponse;
import com.meetmind.meetmindbackend.entity.Comment;
import com.meetmind.meetmindbackend.repository.CommentRepository;
import com.meetmind.meetmindbackend.repository.DiscussionRepository;
import com.meetmind.meetmindbackend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final DiscussionRepository discussionRepository;
    private final UserRepository userRepository;

    public CommentService(
            CommentRepository commentRepository,
            DiscussionRepository discussionRepository,
            UserRepository userRepository) {

        this.commentRepository = commentRepository;
        this.discussionRepository = discussionRepository;
        this.userRepository = userRepository;
    }

    public CommentResponse createComment(CommentRequest request) {

        validateRequest(request);

        Comment comment = new Comment();
        updateFields(comment, request);

        return convertToResponse(commentRepository.save(comment));
    }

    public List<CommentResponse> getByDiscussion(Long discussionId) {

        if (!discussionRepository.existsById(discussionId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Discussion not found");
        }

        return commentRepository
                .findByDiscussionIdOrderByCreatedAtAsc(discussionId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public CommentResponse getCommentById(Long id) {
        return convertToResponse(findComment(id));
    }

    public CommentResponse updateComment(
            Long id, CommentRequest request) {

        Comment comment = findComment(id);
        validateRequest(request);
        updateFields(comment, request);

        return convertToResponse(commentRepository.save(comment));
    }

    public void deleteComment(Long id) {
        commentRepository.delete(findComment(id));
    }

    private void validateRequest(CommentRequest request) {

        if (request.getDiscussionId() == null ||
                !discussionRepository.existsById(request.getDiscussionId())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Valid discussion ID is required");
        }

        if (request.getUserId() == null ||
                !userRepository.existsById(request.getUserId())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Valid user ID is required");
        }

        if (request.getContent() == null || request.getContent().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Comment content is required");
        }
    }

    private void updateFields(Comment comment, CommentRequest request) {

        comment.setDiscussionId(request.getDiscussionId());
        comment.setUserId(request.getUserId());
        comment.setContent(request.getContent().trim());
    }

    private Comment findComment(Long id) {

        return commentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Comment not found"));
    }

    private CommentResponse convertToResponse(Comment comment) {

        return new CommentResponse(
                comment.getId(),
                comment.getDiscussionId(),
                comment.getUserId(),
                comment.getContent(),
                comment.getCreatedAt(),
                comment.getUpdatedAt()
        );
    }
}