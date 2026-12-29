
package com.meetmind.meetmindbackend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.meetmind.meetmindbackend.entity.Meeting;

@Repository
public interface MeetingRepository extends JpaRepository<Meeting, Long> {

    List<Meeting> findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(
        String title, String description
    );

    List<Meeting> findByStatusIgnoreCase(String status);
    
    long countByStatusIgnoreCase(String status);

    long countByCreatedByUserId(Long createdByUserId);

    long countByCreatedByUserIdAndStatusIgnoreCase(
            Long createdByUserId, String status);

    java.util.List<Meeting> findByCreatedByUserId(Long createdByUserId);
}
