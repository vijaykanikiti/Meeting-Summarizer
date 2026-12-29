package com.meetmind.meetmindbackend.service;

import com.meetmind.meetmindbackend.dto.ActionItemRequest;
import com.meetmind.meetmindbackend.dto.ActionItemResponse;
import com.meetmind.meetmindbackend.entity.ActionItem;
import com.meetmind.meetmindbackend.repository.ActionItemRepository;
import com.meetmind.meetmindbackend.repository.MeetingRepository;
import com.meetmind.meetmindbackend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

@Service
public class ActionItemService {

    private final ActionItemRepository actionItemRepository;
    private final MeetingRepository meetingRepository;
    private final UserRepository userRepository;

    private static final Set<String> PRIORITIES =
            Set.of("Low", "Medium", "High", "Urgent");

    private static final Set<String> STATUSES =
            Set.of("Pending", "In Progress", "Completed", "Cancelled");

    public ActionItemService(
            ActionItemRepository actionItemRepository,
            MeetingRepository meetingRepository,
            UserRepository userRepository) {

        this.actionItemRepository = actionItemRepository;
        this.meetingRepository = meetingRepository;
        this.userRepository = userRepository;
    }

    public ActionItemResponse createActionItem(ActionItemRequest request) {

        validateRequest(request);

        ActionItem item = new ActionItem();
        updateFields(item, request);

        return convertToResponse(actionItemRepository.save(item));
    }

    public List<ActionItemResponse> getAllActionItems() {
        return actionItemRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public ActionItemResponse getActionItemById(Long id) {

        ActionItem item = actionItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Action item not found"));

        return convertToResponse(item);
    }

    public List<ActionItemResponse> getByMeeting(Long meetingId) {

        if (!meetingRepository.existsById(meetingId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Meeting not found");
        }

        return actionItemRepository.findByMeetingId(meetingId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public List<ActionItemResponse> getByUser(Long userId) {

        if (!userRepository.existsById(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found");
        }

        return actionItemRepository.findByAssignedToUserId(userId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public List<ActionItemResponse> getByStatus(String status) {

        validateStatus(status);

        return actionItemRepository.findByStatusIgnoreCase(status)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public List<ActionItemResponse> getByPriority(String priority) {

        validatePriority(priority);

        return actionItemRepository.findByPriorityIgnoreCase(priority)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public List<ActionItemResponse> searchActionItems(String keyword) {

        if (keyword == null || keyword.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Search keyword is required");
        }

        return actionItemRepository
                .findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(
                        keyword, keyword)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public ActionItemResponse updateActionItem(
            Long id, ActionItemRequest request) {

        ActionItem item = actionItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Action item not found"));

        validateRequest(request);
        updateFields(item, request);

        return convertToResponse(actionItemRepository.save(item));
    }

    public ActionItemResponse updateStatus(
            Long id, String status) {

        ActionItem item = actionItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Action item not found"));

        validateStatus(status);
        item.setStatus(status);

        return convertToResponse(actionItemRepository.save(item));
    }

    public void deleteActionItem(Long id) {

        ActionItem item = actionItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Action item not found"));

        actionItemRepository.delete(item);
    }

    private void validateRequest(ActionItemRequest request) {

        if (request.getMeetingId() == null ||
                !meetingRepository.existsById(request.getMeetingId())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Valid meeting ID is required");
        }

        if (request.getAssignedToUserId() == null ||
                !userRepository.existsById(request.getAssignedToUserId())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Valid assigned user ID is required");
        }

        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Task title is required");
        }

        if (request.getDueDate() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Due date is required");
        }

        validatePriority(request.getPriority());

        if (request.getStatus() != null &&
                !request.getStatus().isBlank()) {
            validateStatus(request.getStatus());
        }
    }

    private void validatePriority(String priority) {

        if (priority == null ||
                PRIORITIES.stream().noneMatch(
                        p -> p.equalsIgnoreCase(priority))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Priority must be Low, Medium, High or Urgent");
        }
    }

    private void validateStatus(String status) {

        if (status == null ||
                STATUSES.stream().noneMatch(
                        s -> s.equalsIgnoreCase(status))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status must be Pending, In Progress, Completed or Cancelled");
        }
    }

    private void updateFields(
            ActionItem item, ActionItemRequest request) {

        item.setMeetingId(request.getMeetingId());
        item.setAssignedToUserId(request.getAssignedToUserId());
        item.setTitle(request.getTitle().trim());
        item.setDescription(request.getDescription());
        item.setDueDate(request.getDueDate());

        item.setPriority(
                PRIORITIES.stream()
                        .filter(p -> p.equalsIgnoreCase(request.getPriority()))
                        .findFirst()
                        .orElse(request.getPriority())
        );

        String status = request.getStatus();

        if (status == null || status.isBlank()) {
            status = "Pending";
        }

        final String requestedStatus = status;

        item.setStatus(
                STATUSES.stream()
                        .filter(s -> s.equalsIgnoreCase(requestedStatus))
                        .findFirst()
                        .orElse(requestedStatus)
        );
    }

    private ActionItemResponse convertToResponse(ActionItem item) {

        return new ActionItemResponse(
                item.getId(),
                item.getMeetingId(),
                item.getAssignedToUserId(),
                item.getTitle(),
                item.getDescription(),
                item.getDueDate(),
                item.getPriority(),
                item.getStatus(),
                item.getCreatedAt(),
                item.getUpdatedAt()
        );
    }
}