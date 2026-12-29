package com.meetmind.meetmindbackend.repository;

import com.meetmind.meetmindbackend.entity.MeetingSummary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MeetingSummaryRepository
        extends JpaRepository<MeetingSummary, Long> {
	
	long count();

    List<MeetingSummary> findByMeetingId(Long meetingId);

    List<MeetingSummary> findByTranscriptId(Long transcriptId);

    List<MeetingSummary>
    findByOverviewContainingIgnoreCaseOrDetailedSummaryContainingIgnoreCase(
            String overview,
            String detailedSummary
    );
}