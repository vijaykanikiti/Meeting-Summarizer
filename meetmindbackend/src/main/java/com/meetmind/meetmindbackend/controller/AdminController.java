package com.meetmind.meetmindbackend.controller;

import com.meetmind.meetmindbackend.dto.*;
import com.meetmind.meetmindbackend.service.AdminService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // Get all users
    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    // Get user by ID
    @GetMapping("/users/{userId}")
    public ResponseEntity<?> getUserById(
            @PathVariable Long userId) {
        try {
            return ResponseEntity.ok(
                    adminService.getUserById(userId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Update user role
    @PatchMapping("/users/{userId}/role")
    public ResponseEntity<?> updateUserRole(
            @PathVariable Long userId,
            @RequestBody AdminRoleRequest request) {
        try {
            return ResponseEntity.ok(
                    adminService.updateUserRole(userId, request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Activate or deactivate user
    @PatchMapping("/users/{userId}/status")
    public ResponseEntity<?> updateUserStatus(
            @PathVariable Long userId,
            @RequestBody AdminStatusRequest request) {
        try {
            return ResponseEntity.ok(
                    adminService.updateUserStatus(userId, request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Create activity log
    @PostMapping("/activity-logs")
    public ResponseEntity<?> createActivityLog(
            @RequestBody ActivityLogRequest request) {
        try {
            return ResponseEntity.ok(
                    adminService.createActivityLog(request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Get all activity logs
    @GetMapping("/activity-logs")
    public ResponseEntity<?> getAllActivityLogs() {
        return ResponseEntity.ok(
                adminService.getAllActivityLogs());
    }

    // Get activity logs by user
    @GetMapping("/activity-logs/user/{userId}")
    public ResponseEntity<?> getActivityLogsByUser(
            @PathVariable Long userId) {
        try {
            return ResponseEntity.ok(
                    adminService.getActivityLogsByUser(userId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Get activity logs by module
    @GetMapping("/activity-logs/module/{module}")
    public ResponseEntity<?> getActivityLogsByModule(
            @PathVariable String module) {
        return ResponseEntity.ok(
                adminService.getActivityLogsByModule(module));
    }

    // Delete activity log
    @DeleteMapping("/activity-logs/{logId}")
    public ResponseEntity<?> deleteActivityLog(
            @PathVariable Long logId) {
        try {
            adminService.deleteActivityLog(logId);
            return ResponseEntity.ok("Activity log deleted successfully");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}