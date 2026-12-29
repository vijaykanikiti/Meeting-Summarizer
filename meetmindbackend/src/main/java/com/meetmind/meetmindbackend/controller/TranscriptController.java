package com.meetmind.meetmindbackend.controller;

import java.nio.charset.StandardCharsets;
import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.meetmind.meetmindbackend.dto.TranscriptRequest;
import com.meetmind.meetmindbackend.dto.TranscriptResponse;
import com.meetmind.meetmindbackend.service.TranscriptService;

@RestController
@RequestMapping("/api/transcripts")
@CrossOrigin(origins = "http://localhost:5173")
public class TranscriptController {

    private final TranscriptService transcriptService;

    public TranscriptController(TranscriptService transcriptService) {
        this.transcriptService = transcriptService;
    }

    @PostMapping
    public ResponseEntity<TranscriptResponse> createTranscript(
            @RequestBody TranscriptRequest request) {
        return ResponseEntity.ok(
                transcriptService.createTranscript(request));
    }

    @GetMapping
    public ResponseEntity<List<TranscriptResponse>> getAllTranscripts() {
        return ResponseEntity.ok(transcriptService.getAllTranscripts());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TranscriptResponse> getTranscriptById(
            @PathVariable Long id) {
        return ResponseEntity.ok(
                transcriptService.getTranscriptById(id));
    }

    @GetMapping("/meeting/{meetingId}")
    public ResponseEntity<List<TranscriptResponse>> getByMeetingId(
            @PathVariable Long meetingId) {
        return ResponseEntity.ok(
                transcriptService.getByMeetingId(meetingId));
    }

    @GetMapping("/recording/{recordingId}")
    public ResponseEntity<List<TranscriptResponse>> getByRecordingId(
            @PathVariable Long recordingId) {
        return ResponseEntity.ok(
                transcriptService.getByRecordingId(recordingId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TranscriptResponse> updateTranscript(
            @PathVariable Long id,
            @RequestBody TranscriptRequest request) {
        return ResponseEntity.ok(
                transcriptService.updateTranscript(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteTranscript(@PathVariable Long id) {
        transcriptService.deleteTranscript(id);
        return ResponseEntity.ok("Transcript deleted successfully");
    }

    @GetMapping("/search")
    public ResponseEntity<List<TranscriptResponse>> searchTranscripts(
            @RequestParam String keyword) {
        return ResponseEntity.ok(
                transcriptService.searchTranscripts(keyword));
    }

    @GetMapping("/{id}/export")
    public ResponseEntity<byte[]> exportTranscript(@PathVariable Long id) {
        String transcript = transcriptService.exportTranscript(id);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=transcript-" + id + ".txt")
                .contentType(new MediaType(
                        "text", "plain", StandardCharsets.UTF_8))
                .body(transcript.getBytes(StandardCharsets.UTF_8));
    }
}