package com.meetmind.meetmindbackend.repository;

import com.meetmind.meetmindbackend.entity.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ActivityLogRepository
        extends JpaRepository<ActivityLog, Long> {

    List<ActivityLog> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<ActivityLog> findByModuleIgnoreCaseOrderByCreatedAtDesc(
            String module);

    List<ActivityLog> findAllByOrderByCreatedAtDesc();
}