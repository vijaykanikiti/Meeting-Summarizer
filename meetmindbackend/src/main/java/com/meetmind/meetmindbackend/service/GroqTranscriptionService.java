
package com.meetmind.meetmindbackend.service;

import java.io.InputStream;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.meetmind.meetmindbackend.config.GroqConfig;
import com.meetmind.meetmindbackend.dto.TranscriptRequest;
import com.meetmind.meetmindbackend.dto.TranscriptResponse;
import com.meetmind.meetmindbackend.dto.TranscriptSegmentDTO;
import com.meetmind.meetmindbackend.entity.Recording;

@Service
public class GroqTranscriptionService {

    private static final long MAX_FILE_SIZE = 25L * 1024 * 1024;

    private final GroqConfig groqConfig;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final RecordingService recordingService;
    private final TranscriptService transcriptService;

    public GroqTranscriptionService(
            GroqConfig groqConfig,
            RestTemplate restTemplate,
            ObjectMapper objectMapper,
            RecordingService recordingService,
            TranscriptService transcriptService) {

        this.groqConfig = groqConfig;
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
        this.recordingService = recordingService;
        this.transcriptService = transcriptService;
    }

    public TranscriptResponse transcribeRecording(
            Long recordingId, String language) {

        try {
            // 1. Find the existing recording
            Recording recording =
                    recordingService.getRecordingEntity(recordingId);

            if (recording.getMeetingId() == null) {
                throw new RuntimeException(
                        "This recording is not linked to a meeting."
                );
            }

            // 2. Check file size
            if (recording.getFileSize() > MAX_FILE_SIZE) {
                throw new RuntimeException(
                        "Recording exceeds the 25 MB direct-upload limit. "
                        + "Compress or split the audio before transcription."
                );
            }

            // 3. Read the saved recording file
            Resource resource =
                    recordingService.downloadRecording(recordingId);

            byte[] fileBytes;

            try (InputStream inputStream = resource.getInputStream()) {
                fileBytes = inputStream.readAllBytes();
            }

            String fileName = recording.getFileName();

            if (fileName == null || fileName.isBlank()) {
                fileName = "meeting-audio";
            }

            final String uploadFileName = fileName;

            ByteArrayResource audioFile = new ByteArrayResource(fileBytes) {
                @Override
                public String getFilename() {
                    return uploadFileName;
                }
            };

            // 4. Prepare multipart request for Groq
            HttpHeaders fileHeaders = new HttpHeaders();
            fileHeaders.setContentType(MediaType.APPLICATION_OCTET_STREAM);

            HttpEntity<ByteArrayResource> filePart =
                    new HttpEntity<>(audioFile, fileHeaders);

            MultiValueMap<String, Object> body =
                    new LinkedMultiValueMap<>();

            body.add("file", filePart);
            body.add("model", groqConfig.getTranscriptionModel());
            body.add("response_format", "verbose_json");

            if (language != null && !language.isBlank()) {
                body.add("language", language);
            }

            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(groqConfig.getApiKey());
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            HttpEntity<MultiValueMap<String, Object>> request =
                    new HttpEntity<>(body, headers);

            // 5. Call Groq transcription API
            String url = groqConfig.getApiUrl()
                    + "/audio/transcriptions";

            String response = restTemplate.postForObject(
                    url,
                    request,
                    String.class
            );

            JsonNode root = objectMapper.readTree(response);

            String transcriptText =
                    root.path("text").asText("");

            if (transcriptText.isBlank()) {
                throw new RuntimeException(
                        "Groq returned an empty transcript."
                );
            }

            // 6. Convert Groq segments to our existing DTO
            List<TranscriptSegmentDTO> segments =
                    new ArrayList<>();

            JsonNode segmentArray = root.path("segments");

            if (segmentArray.isArray()) {
                for (JsonNode segment : segmentArray) {

                    double start = segment.path("start").asDouble(0);
                    String text = segment.path("text").asText("");

                    if (!text.isBlank()) {
                        segments.add(
                                new TranscriptSegmentDTO(
                                        "Unknown",
                                        formatTime(start),
                                        text.trim()
                                )
                        );
                    }
                }
            }

            // 7. Save transcript using existing TranscriptService
            TranscriptRequest transcriptRequest =
                    new TranscriptRequest();

            transcriptRequest.setMeetingId(recording.getMeetingId());
            transcriptRequest.setRecordingId(recordingId);
            transcriptRequest.setLanguage(
                    root.path("language").asText(
                            language == null ? "unknown" : language
                    )
            );
            transcriptRequest.setContent(transcriptText);
            transcriptRequest.setSegments(segments);
            transcriptRequest.setStatus("Completed");

            return transcriptService.createTranscript(
                    transcriptRequest
            );

        } catch (HttpStatusCodeException e) {

            throw new RuntimeException(
                    "Groq transcription error: "
                    + e.getResponseBodyAsString()
            );

        } catch (Exception e) {

            throw new RuntimeException(
                    "Transcription failed: " + e.getMessage(),
                    e
            );
        }
    }

    private String formatTime(double seconds) {

        long milliseconds = (long) (seconds * 1000);

        Duration duration = Duration.ofMillis(milliseconds);

        long hours = duration.toHours();
        long minutes = duration.toMinutesPart();
        long remainingSeconds = duration.toSecondsPart();

        return String.format(
                Locale.ROOT,
                "%02d:%02d:%02d",
                hours,
                minutes,
                remainingSeconds
        );
    }
}
