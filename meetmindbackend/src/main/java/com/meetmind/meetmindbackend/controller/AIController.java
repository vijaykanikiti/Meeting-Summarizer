
package com.meetmind.meetmindbackend.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.meetmind.meetmindbackend.service.GroqService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import com.meetmind.meetmindbackend.service.GroqTranscriptionService;
import com.meetmind.meetmindbackend.service.GroqSummaryService;
import com.meetmind.meetmindbackend.service.GroqActionItemService;
import com.meetmind.meetmindbackend.service.GroqInsightsService;
import com.meetmind.meetmindbackend.service.GroqMeetingQAService;
import com.meetmind.meetmindbackend.service.GroqEmailService;
import com.meetmind.meetmindbackend.service.GroqTranslationService;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "http://localhost:5173")
public class AIController {

    private final GroqService groqService;

    public AIController(GroqService groqService) {
        this.groqService = groqService;
    }

    @PostMapping("/test")
    public ResponseEntity<Map<String, String>> testAI(
            @RequestBody Map<String, String> request) {

        String prompt = request.get("prompt");

        if (prompt == null || prompt.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Prompt is required")
            );
        }

        String response = groqService.generateResponse(prompt);

        Map<String, String> result = new HashMap<>();
        result.put("message", "Groq AI connected successfully");
        result.put("response", response);

        return ResponseEntity.ok(result);
    }
    
    

@Autowired
private GroqTranscriptionService groqTranscriptionService;

@PostMapping("/transcribe/{recordingId}")
public ResponseEntity<?> transcribeRecording(
        @PathVariable Long recordingId,
        @RequestParam(required = false) String language) {

    try {
        return ResponseEntity.ok(
                groqTranscriptionService.transcribeRecording(
                        recordingId, language
                )
        );

    } catch (RuntimeException e) {

        Map<String, String> error = new HashMap<>();
        error.put("error", e.getMessage());

        return ResponseEntity.badRequest().body(error);
    }
}

@Autowired
private GroqSummaryService groqSummaryService;

@PostMapping("/summarize/{transcriptId}")
public ResponseEntity<?> summarizeTranscript(
        @PathVariable Long transcriptId) {

    try {
        return ResponseEntity.ok(
                groqSummaryService.generateSummary(transcriptId)
        );

    } catch (RuntimeException e) {
        Map<String, String> error = new HashMap<>();
        error.put("error", e.getMessage());

        return ResponseEntity.badRequest().body(error);
    }
}

@Autowired
private GroqActionItemService groqActionItemService;
@PostMapping("/extract-action-items/{transcriptId}")
public ResponseEntity<?> extractActionItems(
        @PathVariable Long transcriptId) {

    try {
        return ResponseEntity.ok(
                groqActionItemService.extractActionItems(transcriptId)
        );

    } catch (RuntimeException e) {
        Map<String, String> error = new HashMap<>();
        error.put("error", e.getMessage());

        return ResponseEntity.badRequest().body(error);
    }
}

@Autowired
private GroqInsightsService groqInsightsService;

@PostMapping("/insights/{transcriptId}")
public ResponseEntity<?> generateInsights(
        @PathVariable Long transcriptId) {

    try {
        return ResponseEntity.ok(
                groqInsightsService.generateInsights(transcriptId)
        );

    } catch (RuntimeException e) {
        Map<String, String> error = new HashMap<>();
        error.put("error", e.getMessage());

        return ResponseEntity.badRequest().body(error);
    }
}

@Autowired
private GroqMeetingQAService groqMeetingQAService;
@PostMapping("/ask/{transcriptId}")
public ResponseEntity<?> askMeetingQuestion(
        @PathVariable Long transcriptId,
        @RequestBody Map<String, String> request) {

    try {
        String question = request.get("question");

        return ResponseEntity.ok(
                groqMeetingQAService.askQuestion(transcriptId, question)
        );

    } catch (RuntimeException e) {
        Map<String, String> error = new HashMap<>();
        error.put("error", e.getMessage());

        return ResponseEntity.badRequest().body(error);
    }
}
@Autowired
private GroqEmailService groqEmailService;
@PostMapping("/generate-email/{transcriptId}")
public ResponseEntity<?> generateFollowUpEmail(
        @PathVariable Long transcriptId) {

    try {
        String email =
                groqEmailService.generateFollowUpEmail(transcriptId);

        Map<String, String> response = new HashMap<>();
        response.put("email", email);

        return ResponseEntity.ok(response);

    } catch (RuntimeException e) {
        Map<String, String> error = new HashMap<>();
        error.put("error", e.getMessage());

        return ResponseEntity.badRequest().body(error);
    }
}

@Autowired
private GroqTranslationService groqTranslationService;

@PostMapping("/translate/{transcriptId}")
public ResponseEntity<?> translateTranscript(
        @PathVariable Long transcriptId,
        @RequestBody Map<String, String> request) {

    try {
        String targetLanguage = request.get("targetLanguage");

        String translatedText =
                groqTranslationService.translateTranscript(
                        transcriptId, targetLanguage);

        Map<String, String> response = new HashMap<>();
        response.put("translatedText", translatedText);

        return ResponseEntity.ok(response);

    } catch (RuntimeException e) {
        Map<String, String> error = new HashMap<>();
        error.put("error", e.getMessage());

        return ResponseEntity.badRequest().body(error);
    }
}
}
