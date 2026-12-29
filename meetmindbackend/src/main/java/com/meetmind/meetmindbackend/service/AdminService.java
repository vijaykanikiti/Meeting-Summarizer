package com.meetmind.meetmindbackend.service;

import com.meetmind.meetmindbackend.dto.*;
import com.meetmind.meetmindbackend.entity.ActivityLog;
import com.meetmind.meetmindbackend.entity.User;
import com.meetmind.meetmindbackend.repository.ActivityLogRepository;
import com.meetmind.meetmindbackend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final ActivityLogRepository activityLogRepository;

    public AdminService(
            UserRepository userRepository,
            ActivityLogRepository activityLogRepository) {
        this.userRepository = userRepository;
        this.activityLogRepository = activityLogRepository;
    }

    private AdminUserResponse toUserResponse(User user) {
        return new AdminUserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getDepartment(),
                user.getStatus(),
                user.getCreatedAt()
        );
    }

    private ActivityLogResponse toLogResponse(ActivityLog log) {
        return new ActivityLogResponse(
                log.getId(),
                log.getUserId(),
                log.getUserName(),
                log.getAction(),
                log.getDescription(),
                log.getModule(),
                log.getCreatedAt()
        );
    }

    private void recordActivity(
            Long userId, String action,
            String description, String module) {

        User user = null;

        if (userId != null) {
            user = userRepository.findById(userId).orElse(null);
        }

        ActivityLog log = new ActivityLog();
        log.setUserId(userId);
        log.setUserName(user != null ? user.getName() : "System");
        log.setAction(action);
        log.setDescription(description);
        log.setModule(module);

        activityLogRepository.save(log);
    }

    public List<AdminUserResponse> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(this::toUserResponse)
                .toList();
    }

    public AdminUserResponse getUserById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        return toUserResponse(user);
    }

    @Transactional
    public AdminUserResponse updateUserRole(
            Long userId, AdminRoleRequest request) {

        if (request.getRole() == null) {
            throw new IllegalArgumentException("Role is required");
        }

        String role = request.getRole().trim().toUpperCase();

        if (!List.of("ADMIN", "ORGANIZER", "MEMBER").contains(role)) {
            throw new IllegalArgumentException(
                    "Role must be ADMIN, ORGANIZER or MEMBER");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        String oldRole = user.getRole();
        user.setRole(role);

        User savedUser = userRepository.save(user);

        recordActivity(
                userId,
                "ROLE_UPDATED",
                "User role changed from " + oldRole + " to " + role,
                "USER_MANAGEMENT"
        );

        return toUserResponse(savedUser);
    }

    @Transactional
    public AdminUserResponse updateUserStatus(
            Long userId, AdminStatusRequest request) {

        if (request.getStatus() == null) {
            throw new IllegalArgumentException("Status is required");
        }

        String status = request.getStatus().trim();

        if (!status.equalsIgnoreCase("Active")
                && !status.equalsIgnoreCase("Inactive")) {
            throw new IllegalArgumentException(
                    "Status must be Active or Inactive");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        String oldStatus = user.getStatus();
        user.setStatus(
                status.equalsIgnoreCase("Active") ? "Active" : "Inactive");

        User savedUser = userRepository.save(user);

        recordActivity(
                userId,
                "STATUS_UPDATED",
                "User status changed from " + oldStatus
                        + " to " + savedUser.getStatus(),
                "USER_MANAGEMENT"
        );

        return toUserResponse(savedUser);
    }

    public ActivityLogResponse createActivityLog(
            ActivityLogRequest request) {

        if (request.getAction() == null
                || request.getAction().isBlank()) {
            throw new IllegalArgumentException("Action is required");
        }

        if (request.getDescription() == null
                || request.getDescription().isBlank()) {
            throw new IllegalArgumentException(
                    "Description is required");
        }

        if (request.getUserId() != null
                && !userRepository.existsById(request.getUserId())) {
            throw new IllegalArgumentException("User not found");
        }

        ActivityLog log = new ActivityLog();
        log.setUserId(request.getUserId());

        User user = request.getUserId() == null
                ? null
                : userRepository.findById(request.getUserId()).orElse(null);

        log.setUserName(user != null ? user.getName() : "System");
        log.setAction(request.getAction());
        log.setDescription(request.getDescription());
        log.setModule(request.getModule());

        return toLogResponse(activityLogRepository.save(log));
    }

    public List<ActivityLogResponse> getAllActivityLogs() {
        return activityLogRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toLogResponse)
                .toList();
    }

    public List<ActivityLogResponse> getActivityLogsByUser(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new IllegalArgumentException("User not found");
        }

        return activityLogRepository
                .findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toLogResponse)
                .toList();
    }

    public List<ActivityLogResponse> getActivityLogsByModule(
            String module) {

        return activityLogRepository
                .findByModuleIgnoreCaseOrderByCreatedAtDesc(module)
                .stream()
                .map(this::toLogResponse)
                .toList();
    }

    public void deleteActivityLog(Long logId) {
        if (!activityLogRepository.existsById(logId)) {
            throw new IllegalArgumentException(
                    "Activity log not found");
        }

        activityLogRepository.deleteById(logId);
    }
}