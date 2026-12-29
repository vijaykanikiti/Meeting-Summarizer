
package com.meetmind.meetmindbackend.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.meetmind.meetmindbackend.dto.RecordingResponse;
import com.meetmind.meetmindbackend.entity.Meeting;
import com.meetmind.meetmindbackend.entity.Recording;
import com.meetmind.meetmindbackend.repository.MeetingRepository;
import com.meetmind.meetmindbackend.repository.RecordingRepository;

@Service
public class RecordingService {

    private final RecordingRepository recordingRepository;
    private final MeetingRepository meetingRepository;
    private final Path uploadDirectory;

    private static final long MAX_FILE_SIZE = 500L * 1024 * 1024;

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
        "mp3", "wav", "m4a", "aac", "ogg",
        "mp4", "mov", "webm", "avi", "mkv"
    );

    public RecordingService(
            RecordingRepository recordingRepository,
            MeetingRepository meetingRepository,
            @Value("${meetmind.upload.directory:uploads/recordings}")
            String uploadDirectory) {

        this.recordingRepository = recordingRepository;
        this.meetingRepository = meetingRepository;
        this.uploadDirectory = Paths.get(uploadDirectory)
                .toAbsolutePath().normalize();
    }

    // Upload Recording
    public RecordingResponse uploadRecording(
            MultipartFile file,
            Long meetingId,
            String description) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Please select a recording file"
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Maximum file size is 500 MB"
            );
        }

        String originalName = file.getOriginalFilename();

        if (originalName == null || originalName.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Invalid file name"
            );
        }

        String cleanName = Paths.get(originalName)
                .getFileName().toString();

        String extension = getExtension(cleanName);

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Unsupported audio or video format"
            );
        }

        if (meetingId != null) {
            Meeting meeting = meetingRepository.findById(meetingId)
                    .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Meeting not found"
                    ));
        }

        String storedFileName = UUID.randomUUID() + "." + extension;
        Path destination = uploadDirectory.resolve(storedFileName)
                .normalize();

        if (!destination.startsWith(uploadDirectory)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Invalid file path"
            );
        }

        try {
            Files.createDirectories(uploadDirectory);

            Files.copy(
                file.getInputStream(),
                destination,
                StandardCopyOption.REPLACE_EXISTING
            );

            Recording recording = new Recording();

            recording.setFileName(cleanName);
            recording.setStoredFileName(storedFileName);
            recording.setFileType(
                isAudio(extension) ? "Audio" : "Video"
            );
            recording.setMimeType(file.getContentType());
            recording.setFileSize(file.getSize());
            recording.setFilePath(destination.toString());
            recording.setMeetingId(meetingId);
            recording.setDescription(description);
            recording.setStatus("Pending Processing");

            Recording saved = recordingRepository.save(recording);

            return new RecordingResponse(saved);

        } catch (IOException exception) {

            try {
                Files.deleteIfExists(destination);
            } catch (IOException ignored) {
                // Preserve the original upload error.
            }

            throw new ResponseStatusException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Unable to save recording file"
            );
        }
    }

    // Get All Recordings
    public List<RecordingResponse> getAllRecordings() {

        return recordingRepository.findAll()
                .stream()
                .map(RecordingResponse::new)
                .toList();
    }

    // Get Recording By ID
    public RecordingResponse getRecordingById(Long id) {

        Recording recording = findRecording(id);

        return new RecordingResponse(recording);
    }

    // Get Recordings By Meeting
    public List<RecordingResponse> getRecordingsByMeeting(Long meetingId) {

        return recordingRepository.findByMeetingId(meetingId)
                .stream()
                .map(RecordingResponse::new)
                .toList();
    }

    // Get Recordings By Status
    public List<RecordingResponse> getRecordingsByStatus(String status) {

        return recordingRepository.findByStatusIgnoreCase(status)
                .stream()
                .map(RecordingResponse::new)
                .toList();
    }

    // Download Recording
    public Resource downloadRecording(Long id) {

        Recording recording = findRecording(id);

        Path filePath = uploadDirectory
                .resolve(recording.getStoredFileName())
                .normalize();

        if (!filePath.startsWith(uploadDirectory)
                || !Files.exists(filePath)
                || !Files.isRegularFile(filePath)) {

            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Recording file not found"
            );
        }

        Resource resource = new FileSystemResource(filePath);

        if (!resource.exists() || !resource.isReadable()) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Recording file cannot be read"
            );
        }

        return resource;
    }

    // Get Recording Entity For Download Headers
    public Recording getRecordingEntity(Long id) {
        return findRecording(id);
    }

    // Update Processing Status
    public RecordingResponse updateStatus(Long id, String status) {

        if (status == null || status.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Status is required"
            );
        }

        Set<String> allowedStatuses = Set.of(
            "Pending Processing", "Processing", "Completed", "Failed"
        );

        String normalizedStatus = allowedStatuses.stream()
                .filter(value -> value.equalsIgnoreCase(status.trim()))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid recording status"
                ));

        Recording recording = findRecording(id);
        recording.setStatus(normalizedStatus);

        return new RecordingResponse(recordingRepository.save(recording));
    }

    // Delete Recording
    public void deleteRecording(Long id) {

        Recording recording = findRecording(id);

        Path filePath = uploadDirectory
                .resolve(recording.getStoredFileName())
                .normalize();

        try {
            if (filePath.startsWith(uploadDirectory)) {
                Files.deleteIfExists(filePath);
            }
        } catch (IOException exception) {
            throw new ResponseStatusException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Unable to delete recording file"
            );
        }

        recordingRepository.delete(recording);
    }

    // Find Recording
    private Recording findRecording(Long id) {

        return recordingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Recording not found with ID: " + id
                ));
    }

    private String getExtension(String fileName) {

        int dotIndex = fileName.lastIndexOf('.');

        if (dotIndex < 0 || dotIndex == fileName.length() - 1) {
            return "";
        }

        return fileName.substring(dotIndex + 1)
                .toLowerCase(Locale.ROOT);
    }

    private boolean isAudio(String extension) {

        return Set.of("mp3", "wav", "m4a", "aac", "ogg")
                .contains(extension);
    }
}
