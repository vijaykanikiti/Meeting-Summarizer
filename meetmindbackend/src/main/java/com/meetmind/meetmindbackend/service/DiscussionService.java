package com.meetmind.meetmindbackend.service;

import com.meetmind.meetmindbackend.dto.DiscussionRequest;
import com.meetmind.meetmindbackend.dto.DiscussionResponse;
import com.meetmind.meetmindbackend.entity.Discussion;
import com.meetmind.meetmindbackend.repository.DiscussionRepository;
import com.meetmind.meetmindbackend.repository.MeetingRepository;
import com.meetmind.meetmindbackend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class DiscussionService {

    private final DiscussionRepository discussionRepository;
    private final MeetingRepository meetingRepository;
    private final UserRepository userRepository;

    public DiscussionService(
            DiscussionRepository discussionRepository,
            MeetingRepository meetingRepository,
            UserRepository userRepository) {

        this.discussionRepository = discussionRepository;
        this.meetingRepository = meetingRepository;
        this.userRepository = userRepository;
    }

    public DiscussionResponse createDiscussion(DiscussionRequest request) {

        validateRequest(request);

        Discussion discussion = new Discussion();
        updateFields(discussion, request);

        return convertToResponse(discussionRepository.save(discussion));
    }

    public List<DiscussionResponse> getAllDiscussions() {

        return discussionRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public DiscussionResponse getDiscussionById(Long id) {

        return convertToResponse(findDiscussion(id));
    }

    public List<DiscussionResponse> getByMeeting(Long meetingId) {

        if (!meetingRepository.existsById(meetingId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Meeting not found");
        }

        return discussionRepository.findByMeetingId(meetingId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public List<DiscussionResponse> getByUser(Long userId) {

        if (!userRepository.existsById(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found");
        }

        return discussionRepository.findByCreatedByUserId(userId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public List<DiscussionResponse> searchDiscussions(String keyword) {

        if (keyword == null || keyword.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Search keyword is required");
        }

        return discussionRepository
                .findByTitleContainingIgnoreCaseOrContentContainingIgnoreCase(
                        keyword, keyword)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public DiscussionResponse updateDiscussion(
            Long id, DiscussionRequest request) {

        Discussion discussion = findDiscussion(id);
        validateRequest(request);
        updateFields(discussion, request);

        return convertToResponse(discussionRepository.save(discussion));
    }

    public void deleteDiscussion(Long id) {

        Discussion discussion = findDiscussion(id);
        discussionRepository.delete(discussion);
    }

    private void validateRequest(DiscussionRequest request) {

        if (request.getMeetingId() == null ||
                !meetingRepository.existsById(request.getMeetingId())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Valid meeting ID is required");
        }

        if (request.getCreatedByUserId() == null ||
                !userRepository.existsById(request.getCreatedByUserId())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Valid user ID is required");
        }

        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Discussion title is required");
        }

        if (request.getContent() == null || request.getContent().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Discussion content is required");
        }
    }

    private void updateFields(
            Discussion discussion, DiscussionRequest request) {

        discussion.setMeetingId(request.getMeetingId());
        discussion.setCreatedByUserId(request.getCreatedByUserId());
        discussion.setTitle(request.getTitle().trim());
        discussion.setContent(request.getContent().trim());
    }

    private Discussion findDiscussion(Long id) {

        return discussionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Discussion not found"));
    }

    private DiscussionResponse convertToResponse(Discussion discussion) {

        return new DiscussionResponse(
                discussion.getId(),
                discussion.getMeetingId(),
                discussion.getCreatedByUserId(),
                discussion.getTitle(),
                discussion.getContent(),
                discussion.getCreatedAt(),
                discussion.getUpdatedAt()
        );
    }
}