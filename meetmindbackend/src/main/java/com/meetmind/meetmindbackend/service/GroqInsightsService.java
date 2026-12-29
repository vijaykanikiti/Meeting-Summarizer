package com.meetmind.meetmindbackend.service;

import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.meetmind.meetmindbackend.dto.TranscriptResponse;

@Service
public class GroqInsightsService {

    private final GroqService groqService;
    private final TranscriptService transcriptService;
    private final ObjectMapper objectMapper;

    public GroqInsightsService(
            GroqService groqService,
            TranscriptService transcriptService,
            ObjectMapper objectMapper) {

        this.groqService = groqService;
        this.transcriptService = transcriptService;
        this.objectMapper = objectMapper;
    }

    public JsonNode generateInsights(Long transcriptId) {

        try {
            TranscriptResponse transcript =
                    transcriptService.getTranscriptById(transcriptId);

            if (transcript.getContent() == null
                    || transcript.getContent().isBlank()) {
                throw new RuntimeException("Transcript content is empty.");
            }

            String prompt = """
                    Analyze the following meeting transcript.

                    Return ONLY valid JSON in this format:
                    {
                      "mainTopics": ["Topic 1", "Topic 2"],
                      "positiveObservations": ["Observation 1"],
                      "negativeObservations": ["Observation 1"],
                      "meetingStrengths": ["Strength 1"],
                      "meetingWeaknesses": ["Weakness 1"],
                      "improvementSuggestions": ["Suggestion 1"],
                      "effectiveness": "Good, Average, or Poor"
                    }

                    Rules:
                    - Do not invent information.
                    - Base all insights only on the transcript.
                    - Be objective and constructive.
                    - Return empty arrays when information is unavailable.
                    - Return valid JSON only.

                    MEETING TRANSCRIPT:
                    """ + transcript.getContent();

            String response = groqService.generateResponse(prompt);

            response = response
                    .replace("```json", "")
                    .replace("```", "")
                    .trim();

            return objectMapper.readTree(response);

        } catch (Exception e) {
            throw new RuntimeException(
                    "AI insights generation failed: " + e.getMessage(), e);
        }
    }
}