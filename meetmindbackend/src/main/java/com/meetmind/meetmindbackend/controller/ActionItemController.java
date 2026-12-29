package com.meetmind.meetmindbackend.controller;

import com.meetmind.meetmindbackend.dto.ActionItemRequest;
import com.meetmind.meetmindbackend.dto.ActionItemResponse;
import com.meetmind.meetmindbackend.dto.ActionItemStatusRequest;
import com.meetmind.meetmindbackend.service.ActionItemService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/action-items")
@CrossOrigin(origins = "http://localhost:5173")
public class ActionItemController {

    private final ActionItemService actionItemService;

    public ActionItemController(ActionItemService actionItemService) {
        this.actionItemService = actionItemService;
    }

    @PostMapping
    public ActionItemResponse createActionItem(
            @RequestBody ActionItemRequest request) {
        return actionItemService.createActionItem(request);
    }

    @GetMapping
    public List<ActionItemResponse> getAllActionItems() {
        return actionItemService.getAllActionItems();
    }

    @GetMapping("/{id}")
    public ActionItemResponse getActionItemById(
            @PathVariable Long id) {
        return actionItemService.getActionItemById(id);
    }

    @GetMapping("/meeting/{meetingId}")
    public List<ActionItemResponse> getByMeeting(
            @PathVariable Long meetingId) {
        return actionItemService.getByMeeting(meetingId);
    }

    @GetMapping("/user/{userId}")
    public List<ActionItemResponse> getByUser(
            @PathVariable Long userId) {
        return actionItemService.getByUser(userId);
    }

    @GetMapping("/status/{status}")
    public List<ActionItemResponse> getByStatus(
            @PathVariable String status) {
        return actionItemService.getByStatus(status);
    }

    @GetMapping("/priority/{priority}")
    public List<ActionItemResponse> getByPriority(
            @PathVariable String priority) {
        return actionItemService.getByPriority(priority);
    }

    @GetMapping("/search")
    public List<ActionItemResponse> search(
            @RequestParam String keyword) {
        return actionItemService.searchActionItems(keyword);
    }

    @PutMapping("/{id}")
    public ActionItemResponse updateActionItem(
            @PathVariable Long id,
            @RequestBody ActionItemRequest request) {
        return actionItemService.updateActionItem(id, request);
    }

    @PatchMapping("/{id}/status")
    public ActionItemResponse updateStatus(
            @PathVariable Long id,
            @RequestBody ActionItemStatusRequest request) {
        return actionItemService.updateStatus(id, request.getStatus());
    }

    @DeleteMapping("/{id}")
    public String deleteActionItem(@PathVariable Long id) {
        actionItemService.deleteActionItem(id);
        return "Action item deleted successfully";
    }
}