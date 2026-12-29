package com.meetmind.meetmindbackend.repository;

import com.meetmind.meetmindbackend.entity.ActionItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ActionItemRepository
        extends JpaRepository<ActionItem, Long> {

    List<ActionItem> findByMeetingId(Long meetingId);

    List<ActionItem> findByAssignedToUserId(Long userId);

    List<ActionItem> findByStatusIgnoreCase(String status);

    List<ActionItem> findByPriorityIgnoreCase(String priority);

    List<ActionItem>
    findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(
            String title,
            String description
    );
    
    long countByStatusIgnoreCase(String status);

    long countByMeetingIdIn(java.util.List<Long> meetingIds);

    long countByMeetingIdInAndStatusIgnoreCase(
            java.util.List<Long> meetingIds, String status);
}