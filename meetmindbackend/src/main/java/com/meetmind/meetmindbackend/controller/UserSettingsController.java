package com.meetmind.meetmindbackend.controller;

import com.meetmind.meetmindbackend.dto.*;
import com.meetmind.meetmindbackend.service.UserSettingsService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings")
@CrossOrigin(origins = "http://localhost:5173")
public class UserSettingsController {

    private final UserSettingsService settingsService;

    public UserSettingsController(UserSettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping("/{userId}")
    public ResponseEntity<?> getSettings(@PathVariable Long userId) {
        try {
            return ResponseEntity.ok(
                    settingsService.getSettings(userId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{userId}")
    public ResponseEntity<?> updateSettings(
            @PathVariable Long userId,
            @RequestBody UserSettingsRequest request) {
        try {
            return ResponseEntity.ok(
                    settingsService.updateSettings(userId, request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PatchMapping("/{userId}/notifications")
    public ResponseEntity<?> updateNotifications(
            @PathVariable Long userId,
            @RequestBody NotificationSettingsRequest request) {
        try {
            return ResponseEntity.ok(
                    settingsService.updateNotifications(userId, request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PatchMapping("/{userId}/theme")
    public ResponseEntity<?> updateTheme(
            @PathVariable Long userId,
            @RequestBody ThemeRequest request) {
        try {
            return ResponseEntity.ok(
                    settingsService.updateTheme(userId, request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PatchMapping("/{userId}/language")
    public ResponseEntity<?> updateLanguage(
            @PathVariable Long userId,
            @RequestBody LanguageRequest request) {
        try {
            return ResponseEntity.ok(
                    settingsService.updateLanguage(userId, request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{userId}/password")
    public ResponseEntity<?> changePassword(
            @PathVariable Long userId,
            @RequestBody ChangePasswordRequest request) {
        try {
            return ResponseEntity.ok(
                    settingsService.changePassword(userId, request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}