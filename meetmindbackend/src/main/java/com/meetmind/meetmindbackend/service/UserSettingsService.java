package com.meetmind.meetmindbackend.service;

import com.meetmind.meetmindbackend.dto.*;
import com.meetmind.meetmindbackend.entity.User;
import com.meetmind.meetmindbackend.entity.UserSettings;
import com.meetmind.meetmindbackend.repository.UserRepository;
import com.meetmind.meetmindbackend.repository.UserSettingsRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@Service
public class UserSettingsService {

    private final UserSettingsRepository settingsRepository;
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder =
            new BCryptPasswordEncoder();

    public UserSettingsService(
            UserSettingsRepository settingsRepository,
            UserRepository userRepository) {
        this.settingsRepository = settingsRepository;
        this.userRepository = userRepository;
    }

    private UserSettings getOrCreateSettings(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new IllegalArgumentException("User not found");
        }

        return settingsRepository.findByUserId(userId)
                .orElseGet(() -> {
                    UserSettings settings = new UserSettings();
                    settings.setUserId(userId);
                    return settingsRepository.save(settings);
                });
    }

    private UserSettingsResponse toResponse(UserSettings s) {
        return new UserSettingsResponse(
                s.getId(),
                s.getUserId(),
                s.isEmailNotifications(),
                s.isMeetingReminders(),
                s.isTaskNotifications(),
                s.getTheme(),
                s.getLanguage(),
                s.getUpdatedAt()
        );
    }

    public UserSettingsResponse getSettings(Long userId) {
        return toResponse(getOrCreateSettings(userId));
    }

    public UserSettingsResponse updateSettings(
            Long userId, UserSettingsRequest request) {

        UserSettings settings = getOrCreateSettings(userId);

        settings.setEmailNotifications(request.isEmailNotifications());
        settings.setMeetingReminders(request.isMeetingReminders());
        settings.setTaskNotifications(request.isTaskNotifications());

        validateTheme(request.getTheme());
        validateLanguage(request.getLanguage());

        settings.setTheme(request.getTheme());
        settings.setLanguage(request.getLanguage());

        return toResponse(settingsRepository.save(settings));
    }

    public UserSettingsResponse updateNotifications(
            Long userId, NotificationSettingsRequest request) {

        UserSettings settings = getOrCreateSettings(userId);

        settings.setEmailNotifications(request.isEmailNotifications());
        settings.setMeetingReminders(request.isMeetingReminders());
        settings.setTaskNotifications(request.isTaskNotifications());

        return toResponse(settingsRepository.save(settings));
    }

    public UserSettingsResponse updateTheme(
            Long userId, ThemeRequest request) {

        validateTheme(request.getTheme());

        UserSettings settings = getOrCreateSettings(userId);
        settings.setTheme(request.getTheme());

        return toResponse(settingsRepository.save(settings));
    }

    public UserSettingsResponse updateLanguage(
            Long userId, LanguageRequest request) {

        validateLanguage(request.getLanguage());

        UserSettings settings = getOrCreateSettings(userId);
        settings.setLanguage(request.getLanguage());

        return toResponse(settingsRepository.save(settings));
    }

    private void validateTheme(String theme) {
        if (theme == null ||
                !(theme.equalsIgnoreCase("Light")
                || theme.equalsIgnoreCase("Dark")
                || theme.equalsIgnoreCase("System"))) {
            throw new IllegalArgumentException(
                    "Theme must be Light, Dark or System");
        }
    }

    private void validateLanguage(String language) {
        if (language == null || language.trim().isEmpty()) {
            throw new IllegalArgumentException("Language is required");
        }
    }

    @Transactional
    public String changePassword(
            Long userId, ChangePasswordRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        if (request.getCurrentPassword() == null ||
                request.getNewPassword() == null ||
                request.getConfirmPassword() == null) {
            throw new IllegalArgumentException(
                    "All password fields are required");
        }

        if (!passwordEncoder.matches(
                request.getCurrentPassword(), user.getPassword())) {
            throw new IllegalArgumentException(
                    "Current password is incorrect");
        }

        if (request.getNewPassword().length() < 8) {
            throw new IllegalArgumentException(
                    "New password must contain at least 8 characters");
        }

        if (!request.getNewPassword().equals(
                request.getConfirmPassword())) {
            throw new IllegalArgumentException(
                    "New password and confirm password do not match");
        }

        if (request.getCurrentPassword().equals(
                request.getNewPassword())) {
            throw new IllegalArgumentException(
                    "New password must be different from current password");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        return "Password changed successfully";
    }
}