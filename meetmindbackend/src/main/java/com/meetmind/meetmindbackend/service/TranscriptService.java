package com.meetmind.meetmindbackend.service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.meetmind.meetmindbackend.dto.TranscriptRequest;
import com.meetmind.meetmindbackend.dto.TranscriptResponse;
import com.meetmind.meetmindbackend.dto.TranscriptSegmentDTO;
import com.meetmind.meetmindbackend.entity.Meeting;
import com.meetmind.meetmindbackend.entity.Recording;
import com.meetmind.meetmindbackend.entity.Transcript;
import com.meetmind.meetmindbackend.entity.TranscriptSegment;
import com.meetmind.meetmindbackend.repository.MeetingRepository;
import com.meetmind.meetmindbackend.repository.RecordingRepository;
import com.meetmind.meetmindbackend.repository.TranscriptRepository;

@Service
public class TranscriptService {

    private final TranscriptRepository transcriptRepository;
    private final MeetingRepository meetingRepository;
    private final RecordingRepository recordingRepository;

    public TranscriptService(
            TranscriptRepository transcriptRepository,
            MeetingRepository meetingRepository,
            RecordingRepository recordingRepository) {
        this.transcriptRepository = transcriptRepository;
        this.meetingRepository = meetingRepository;
        this.recordingRepository = recordingRepository;
    }

    public TranscriptResponse createTranscript(TranscriptRequest request) {
        validateRequest(request);

        Transcript transcript = new Transcript();
        applyRequest(transcript, request);

        return convertToResponse(transcriptRepository.save(transcript));
    }

    public List<TranscriptResponse> getAllTranscripts() {
        return transcriptRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public TranscriptResponse getTranscriptById(Long id) {
        return convertToResponse(findTranscript(id));
    }

    public List<TranscriptResponse> getByMeetingId(Long meetingId) {
        if (!meetingRepository.existsById(meetingId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Meeting not found");
        }

        return transcriptRepository
                .findByMeetingIdOrderByCreatedAtDesc(meetingId)
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<TranscriptResponse> getByRecordingId(Long recordingId) {
        if (!recordingRepository.existsById(recordingId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Recording not found");
        }

        return transcriptRepository.findByRecordingId(recordingId)
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public TranscriptResponse updateTranscript(Long id, TranscriptRequest request) {
        validateRequest(request);

        Transcript transcript = findTranscript(id);
        applyRequest(transcript, request);

        return convertToResponse(transcriptRepository.save(transcript));
    }

    public void deleteTranscript(Long id) {
        Transcript transcript = findTranscript(id);
        transcriptRepository.delete(transcript);
    }

    public List<TranscriptResponse> searchTranscripts(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Search keyword is required");
        }

        return transcriptRepository
                .findByContentContainingIgnoreCase(keyword.trim())
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public String exportTranscript(Long id) {
        Transcript transcript = findTranscript(id);

        StringBuilder output = new StringBuilder();
        output.append("MEETING TRANSCRIPT\n");
        output.append("==================\n");
        output.append("Meeting ID: ").append(transcript.getMeetingId()).append("\n");
        output.append("Language: ").append(transcript.getLanguage()).append("\n\n");

        if (transcript.getSegments() != null
                && !transcript.getSegments().isEmpty()) {

            for (TranscriptSegment segment : transcript.getSegments()) {
                output.append("[")
                      .append(segment.getTime() == null ? "" : segment.getTime())
                      .append("] ");

                output.append(segment.getSpeaker() == null
                        ? "Unknown Speaker" : segment.getSpeaker());

                output.append(": ")
                      .append(segment.getText() == null ? "" : segment.getText())
                      .append("\n\n");
            }
        } else {
            output.append(transcript.getContent() == null
                    ? "" : transcript.getContent());
        }

        return output.toString();
    }

    private void validateRequest(TranscriptRequest request) {
        if (request == null || request.getMeetingId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Meeting ID is required");
        }

        if (!meetingRepository.existsById(request.getMeetingId())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Meeting not found");
        }

        if (request.getRecordingId() != null) {
            Recording recording = recordingRepository
                    .findById(request.getRecordingId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Recording not found"));

            if (!request.getMeetingId().equals(recording.getMeetingId())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Recording does not belong to this meeting");
            }
        }

        boolean hasContent = request.getContent() != null
                && !request.getContent().trim().isEmpty();

        boolean hasSegments = request.getSegments() != null
                && !request.getSegments().isEmpty();

        if (!hasContent && !hasSegments) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Transcript content or at least one segment is required");
        }
    }

    private void applyRequest(Transcript transcript, TranscriptRequest request) {
        transcript.setMeetingId(request.getMeetingId());
        transcript.setRecordingId(request.getRecordingId());
        transcript.setLanguage(request.getLanguage());
        transcript.setStatus(
                request.getStatus() == null || request.getStatus().isBlank()
                        ? "Completed" : request.getStatus());

        List<TranscriptSegment> segments = new ArrayList<>();

        if (request.getSegments() != null) {
            for (TranscriptSegmentDTO dto : request.getSegments()) {
                TranscriptSegment segment = new TranscriptSegment(
                        dto.getSpeaker(), dto.getTime(), dto.getText());
                segments.add(segment);
            }
        }

        transcript.setSegments(segments);

        String content = request.getContent();

        if ((content == null || content.isBlank()) && !segments.isEmpty()) {
            content = segments.stream()
                    .map(TranscriptSegment::getText)
                    .filter(text -> text != null)
                    .collect(Collectors.joining(" "));
        }

        transcript.setContent(content);
    }

    private Transcript findTranscript(Long id) {
        return transcriptRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Transcript not found"));
    }

    private TranscriptResponse convertToResponse(Transcript transcript) {
        List<TranscriptSegmentDTO> segments = transcript.getSegments()
                .stream()
                .map(segment -> new TranscriptSegmentDTO(
                        segment.getSpeaker(),
                        segment.getTime(),
                        segment.getText()))
                .collect(Collectors.toList());

        return new TranscriptResponse(
                transcript.getId(),
                transcript.getMeetingId(),
                transcript.getRecordingId(),
                transcript.getLanguage(),
                transcript.getContent(),
                segments,
                transcript.getStatus(),
                transcript.getCreatedAt(),
                transcript.getUpdatedAt());
    }
}