package com.meetmind.meetmindbackend.service;

import com.meetmind.meetmindbackend.dto.SummaryRequest;
import com.meetmind.meetmindbackend.dto.SummaryResponse;
import com.meetmind.meetmindbackend.entity.MeetingSummary;
import com.meetmind.meetmindbackend.repository.MeetingRepository;
import com.meetmind.meetmindbackend.repository.MeetingSummaryRepository;
import com.meetmind.meetmindbackend.repository.TranscriptRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class MeetingSummaryService {

    private final MeetingSummaryRepository summaryRepository;
    private final MeetingRepository meetingRepository;
    private final TranscriptRepository transcriptRepository;

    public MeetingSummaryService(
            MeetingSummaryRepository summaryRepository,
            MeetingRepository meetingRepository,
            TranscriptRepository transcriptRepository) {

        this.summaryRepository = summaryRepository;
        this.meetingRepository = meetingRepository;
        this.transcriptRepository = transcriptRepository;
    }

    public SummaryResponse createSummary(SummaryRequest request) {

        validateRequest(request);

        MeetingSummary summary = new MeetingSummary();

        updateSummaryFields(summary, request);

        MeetingSummary saved = summaryRepository.save(summary);

        return convertToResponse(saved);
    }

    public List<SummaryResponse> getAllSummaries() {

        return summaryRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public SummaryResponse getSummaryById(Long id) {

        MeetingSummary summary = summaryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Summary not found"));

        return convertToResponse(summary);
    }

    public List<SummaryResponse> getSummariesByMeeting(Long meetingId) {

        if (!meetingRepository.existsById(meetingId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Meeting not found");
        }

        return summaryRepository.findByMeetingId(meetingId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public List<SummaryResponse> getSummariesByTranscript(Long transcriptId) {

        if (!transcriptRepository.existsById(transcriptId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Transcript not found");
        }

        return summaryRepository.findByTranscriptId(transcriptId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public List<SummaryResponse> searchSummaries(String keyword) {

        if (keyword == null || keyword.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Search keyword is required");
        }

        return summaryRepository
                .findByOverviewContainingIgnoreCaseOrDetailedSummaryContainingIgnoreCase(
                        keyword, keyword)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public SummaryResponse updateSummary(Long id, SummaryRequest request) {

        MeetingSummary summary = summaryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Summary not found"));

        validateRequest(request);

        updateSummaryFields(summary, request);

        return convertToResponse(summaryRepository.save(summary));
    }

    public void deleteSummary(Long id) {

        MeetingSummary summary = summaryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Summary not found"));

        summaryRepository.delete(summary);
    }

    private void validateRequest(SummaryRequest request) {

        if (request.getMeetingId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Meeting ID is required");
        }

        if (!meetingRepository.existsById(request.getMeetingId())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Meeting not found");
        }

        if (request.getOverview() == null ||
                request.getOverview().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Overview is required");
        }

        if (request.getTranscriptId() != null) {

            var transcript = transcriptRepository.findById(
                    request.getTranscriptId()
            ).orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Transcript not found"));

            if (!request.getMeetingId().equals(transcript.getMeetingId())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Transcript does not belong to this meeting");
            }
        }
    }

    private void updateSummaryFields(
            MeetingSummary summary,
            SummaryRequest request) {

        summary.setMeetingId(request.getMeetingId());
        summary.setTranscriptId(request.getTranscriptId());
        summary.setOverview(request.getOverview());
        summary.setDetailedSummary(request.getDetailedSummary());
        summary.setKeyPoints(request.getKeyPoints());
        summary.setDecisions(request.getDecisions());
        summary.setTopics(request.getTopics());
        summary.setSentiment(request.getSentiment());
    }

    private SummaryResponse convertToResponse(MeetingSummary summary) {

        return new SummaryResponse(
                summary.getId(),
                summary.getMeetingId(),
                summary.getTranscriptId(),
                summary.getOverview(),
                summary.getDetailedSummary(),
                summary.getKeyPoints(),
                summary.getDecisions(),
                summary.getTopics(),
                summary.getSentiment(),
                summary.getCreatedAt()
        );
    }
}