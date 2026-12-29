package com.meetmind.meetmindbackend.repository;

import com.meetmind.meetmindbackend.entity.Discussion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DiscussionRepository
        extends JpaRepository<Discussion, Long> {

    List<Discussion> findByMeetingId(Long meetingId);

    List<Discussion> findByCreatedByUserId(Long userId);

    List<Discussion>
    findByTitleContainingIgnoreCaseOrContentContainingIgnoreCase(
            String title, String content);
}