
package com.meetmind.meetmindbackend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.meetmind.meetmindbackend.entity.Recording;

@Repository
public interface RecordingRepository
        extends JpaRepository<Recording, Long> {
	
	

    List<Recording> findByMeetingId(Long meetingId);

    List<Recording> findByStatusIgnoreCase(String status);
    
    long count();
    
    long countByStatusIgnoreCase(String status);
}
