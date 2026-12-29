
package com.meetmind.meetmindbackend.controller;

import java.nio.charset.StandardCharsets;
import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.meetmind.meetmindbackend.dto.RecordingResponse;
import com.meetmind.meetmindbackend.dto.RecordingStatusRequest;
import com.meetmind.meetmindbackend.entity.Recording;
import com.meetmind.meetmindbackend.service.RecordingService;

@RestController
@RequestMapping("/api/recordings")
@CrossOrigin(origins = "http://localhost:5173")
public class RecordingController {

    private final RecordingService recordingService;

    public RecordingController(RecordingService recordingService) {
        this.recordingService = recordingService;
    }

    // Upload Recording
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public RecordingResponse uploadRecording(
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) Long meetingId,
            @RequestParam(required = false) String description) {

        return recordingService.uploadRecording(
            file, meetingId, description
        );
    }

    // Get All Recordings
    @GetMapping
    public List<RecordingResponse> getAllRecordings() {

        return recordingService.getAllRecordings();
    }

    // Get Recording By ID
    @GetMapping("/{id}")
    public RecordingResponse getRecordingById(@PathVariable Long id) {

        return recordingService.getRecordingById(id);
    }

    // Get Recordings By Meeting
    @GetMapping("/meeting/{meetingId}")
    public List<RecordingResponse> getRecordingsByMeeting(
            @PathVariable Long meetingId) {

        return recordingService.getRecordingsByMeeting(meetingId);
    }

    // Get Recordings By Status
    @GetMapping("/status/{status}")
    public List<RecordingResponse> getRecordingsByStatus(
            @PathVariable String status) {

        return recordingService.getRecordingsByStatus(status);
    }

    // Download Recording
    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> downloadRecording(
            @PathVariable Long id) {

        Recording recording = recordingService.getRecordingEntity(id);
        Resource resource = recordingService.downloadRecording(id);

        String contentType = recording.getMimeType();

        MediaType mediaType;

        try {
            mediaType = contentType == null
                    ? MediaType.APPLICATION_OCTET_STREAM
                    : MediaType.parseMediaType(contentType);
        } catch (Exception exception) {
            mediaType = MediaType.APPLICATION_OCTET_STREAM;
        }

        ContentDisposition disposition = ContentDisposition.attachment()
                .filename(recording.getFileName(), StandardCharsets.UTF_8)
                .build();

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(
                    HttpHeaders.CONTENT_DISPOSITION,
                    disposition.toString()
                )
                .body(resource);
    }

    // Update Recording Status
    @PutMapping("/{id}/status")
    public RecordingResponse updateStatus(
            @PathVariable Long id,
            @RequestBody RecordingStatusRequest request) {

        return recordingService.updateStatus(id, request.getStatus());
    }

    // Delete Recording
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRecording(@PathVariable Long id) {

        recordingService.deleteRecording(id);
    }
}
