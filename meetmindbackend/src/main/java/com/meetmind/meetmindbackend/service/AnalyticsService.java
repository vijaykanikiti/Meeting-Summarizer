package com.meetmind.meetmindbackend.service;

import com.meetmind.meetmindbackend.dto.*;
import com.meetmind.meetmindbackend.entity.Meeting;
import com.meetmind.meetmindbackend.repository.*;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private final UserRepository userRepository;
    private final MeetingRepository meetingRepository;
    private final RecordingRepository recordingRepository;
    private final MeetingSummaryRepository summaryRepository;
    private final ActionItemRepository actionItemRepository;

    public AnalyticsService(
            UserRepository userRepository,
            MeetingRepository meetingRepository,
            RecordingRepository recordingRepository,
            MeetingSummaryRepository summaryRepository,
            ActionItemRepository actionItemRepository) {
        this.userRepository = userRepository;
        this.meetingRepository = meetingRepository;
        this.recordingRepository = recordingRepository;
        this.summaryRepository = summaryRepository;
        this.actionItemRepository = actionItemRepository;
    }

    // Admin: overall dashboard statistics
    public AdminAnalyticsResponse getAdminOverview() {

        return new AdminAnalyticsResponse(
                userRepository.count(),
                userRepository.countByStatusIgnoreCase("Active"),
                userRepository.countByStatusIgnoreCase("Inactive"),

                meetingRepository.count(),
                meetingRepository.countByStatusIgnoreCase("Scheduled"),
                meetingRepository.countByStatusIgnoreCase("Completed"),

                recordingRepository.count(),
                summaryRepository.count(),

                actionItemRepository.count(),
                actionItemRepository.countByStatusIgnoreCase("Completed"),
                actionItemRepository.countByStatusIgnoreCase("Pending")
        );
    }

    // Admin: user statistics
    public UserAnalyticsResponse getUserAnalytics() {

        return new UserAnalyticsResponse(
                userRepository.count(),
                userRepository.countByRoleIgnoreCase("ADMIN"),
                userRepository.countByRoleIgnoreCase("ORGANIZER"),
                userRepository.countByRoleIgnoreCase("MEMBER"),
                userRepository.countByStatusIgnoreCase("Active"),
                userRepository.countByStatusIgnoreCase("Inactive")
        );
    }

    // Admin: meeting statistics
    public MeetingAnalyticsResponse getMeetingAnalytics() {

        return new MeetingAnalyticsResponse(
                meetingRepository.count(),
                meetingRepository.countByStatusIgnoreCase("Scheduled"),
                meetingRepository.countByStatusIgnoreCase("Completed"),
                meetingRepository.countByStatusIgnoreCase("Cancelled")
        );
    }

    // Admin: recording statistics
    public RecordingAnalyticsResponse getRecordingAnalytics() {

        return new RecordingAnalyticsResponse(
                recordingRepository.count(),
                recordingRepository.countByStatusIgnoreCase(
                        "Pending Processing"),
                recordingRepository.countByStatusIgnoreCase("Processing"),
                recordingRepository.countByStatusIgnoreCase("Completed"),
                recordingRepository.countByStatusIgnoreCase("Failed")
        );
    }

    // Admin: summary statistics
    public SummaryAnalyticsResponse getSummaryAnalytics() {

        return new SummaryAnalyticsResponse(summaryRepository.count());
    }

    // Organizer: overview for meetings created by this organizer
    public OrganizerAnalyticsResponse getOrganizerOverview(Long userId) {

        validateOrganizer(userId);

        List<Meeting> meetings =
                meetingRepository.findByCreatedByUserId(userId);

        List<Long> meetingIds = meetings.stream()
                .map(Meeting::getId)
                .collect(Collectors.toList());

        long totalTasks = meetingIds.isEmpty() ? 0 :
                actionItemRepository.countByMeetingIdIn(meetingIds);

        long completedTasks = meetingIds.isEmpty() ? 0 :
                actionItemRepository.countByMeetingIdInAndStatusIgnoreCase(
                        meetingIds, "Completed");

        long pendingTasks = meetingIds.isEmpty() ? 0 :
                actionItemRepository.countByMeetingIdInAndStatusIgnoreCase(
                        meetingIds, "Pending");

        return new OrganizerAnalyticsResponse(
                meetings.size(),
                meetingRepository.countByCreatedByUserIdAndStatusIgnoreCase(
                        userId, "Scheduled"),
                meetingRepository.countByCreatedByUserIdAndStatusIgnoreCase(
                        userId, "Completed"),
                meetingRepository.countByCreatedByUserIdAndStatusIgnoreCase(
                        userId, "Cancelled"),
                totalTasks,
                completedTasks,
                pendingTasks
        );
    }

    // Organizer: meeting statistics
    public MeetingAnalyticsResponse getOrganizerMeetings(Long userId) {

        validateOrganizer(userId);

        return new MeetingAnalyticsResponse(
                meetingRepository.countByCreatedByUserId(userId),
                meetingRepository.countByCreatedByUserIdAndStatusIgnoreCase(
                        userId, "Scheduled"),
                meetingRepository.countByCreatedByUserIdAndStatusIgnoreCase(
                        userId, "Completed"),
                meetingRepository.countByCreatedByUserIdAndStatusIgnoreCase(
                        userId, "Cancelled")
        );
    }

    // Organizer: task statistics
    public OrganizerAnalyticsResponse getOrganizerTasks(Long userId) {

        validateOrganizer(userId);

        List<Long> meetingIds = meetingRepository
                .findByCreatedByUserId(userId)
                .stream()
                .map(Meeting::getId)
                .collect(Collectors.toList());

        if (meetingIds.isEmpty()) {
            return new OrganizerAnalyticsResponse(
                    0, 0, 0, 0, 0, 0, 0);
        }

        return new OrganizerAnalyticsResponse(
                meetingIds.size(),
                meetingRepository.countByCreatedByUserIdAndStatusIgnoreCase(
                        userId, "Scheduled"),
                meetingRepository.countByCreatedByUserIdAndStatusIgnoreCase(
                        userId, "Completed"),
                meetingRepository.countByCreatedByUserIdAndStatusIgnoreCase(
                        userId, "Cancelled"),
                actionItemRepository.countByMeetingIdIn(meetingIds),
                actionItemRepository.countByMeetingIdInAndStatusIgnoreCase(
                        meetingIds, "Completed"),
                actionItemRepository.countByMeetingIdInAndStatusIgnoreCase(
                        meetingIds, "Pending")
        );
    }

    private void validateOrganizer(Long userId) {

        var user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        if (!"ORGANIZER".equalsIgnoreCase(user.getRole())) {
            throw new IllegalArgumentException(
                    "This user is not a Meeting Organizer");
        }
    }
}