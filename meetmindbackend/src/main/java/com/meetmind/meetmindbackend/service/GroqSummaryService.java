
package com.meetmind.meetmindbackend.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import com.meetmind.meetmindbackend.config.GroqConfig;
import com.meetmind.meetmindbackend.dto.TranscriptResponse;
import com.meetmind.meetmindbackend.dto.SummaryRequest;

@Service
public class GroqSummaryService {

    private final GroqService groqService;
    private final GroqConfig groqConfig;
    private final TranscriptService transcriptService;
    private final MeetingSummaryService meetingSummaryService;
    private final ObjectMapper objectMapper;

    public GroqSummaryService(
            GroqService groqService,
            GroqConfig groqConfig,
            TranscriptService transcriptService,
            MeetingSummaryService meetingSummaryService,
            ObjectMapper objectMapper) {

        this.groqService = groqService;
        this.groqConfig = groqConfig;
        this.transcriptService = transcriptService;
        this.meetingSummaryService = meetingSummaryService;
        this.objectMapper = objectMapper;
    }

    public Object generateSummary(Long transcriptId) {

        try {

            // 1. Get existing transcript
            TranscriptResponse transcript =
                    transcriptService.getTranscriptById(transcriptId);

            if (transcript.getContent() == null
                    || transcript.getContent().isBlank()) {

                throw new RuntimeException(
                        "Transcript content is empty."
                );
            }

            // 2. Prepare AI prompt
            String prompt = """
                    Analyze the following meeting transcript.

                    Generate a structured meeting summary.

                    Return ONLY valid JSON with these fields:

                    {
                      "overview": "Short meeting overview",
                      "detailedSummary": "Detailed meeting summary",
                      "keyPoints": ["Point 1", "Point 2"],
                      "decisions": ["Decision 1", "Decision 2"],
                      "topics": ["Topic 1", "Topic 2"],
                      "sentiment": "Positive, Neutral, or Negative"
                    }

                    Rules:
                    - Do not invent information.
                    - Include only decisions actually discussed.
                    - Keep the overview concise.
                    - Extract important discussion points.
                    - Return empty arrays when no information exists.
                    - Return valid JSON only.

                    MEETING TRANSCRIPT:

                    """ + transcript.getContent();

            // 3. Send transcript to Groq AI
            String aiResponse =
                    groqService.generateResponse(prompt);

            // 4. Parse AI JSON response
            JsonNode root = objectMapper.readTree(aiResponse);

            SummaryRequest summaryRequest =
                    new SummaryRequest();

            summaryRequest.setMeetingId(
                    transcript.getMeetingId()
            );

            summaryRequest.setTranscriptId(transcriptId);

            summaryRequest.setOverview(
                    root.path("overview").asText("")
            );

            summaryRequest.setDetailedSummary(
                    root.path("detailedSummary").asText("")
            );

            summaryRequest.setKeyPoints(
                    readStringList(root.path("keyPoints"))
            );

            summaryRequest.setDecisions(
                    readStringList(root.path("decisions"))
            );

            summaryRequest.setTopics(
                    readStringList(root.path("topics"))
            );

            summaryRequest.setSentiment(
                    root.path("sentiment").asText("Neutral")
            );

            // 5. Save summary in MySQL
            return meetingSummaryService.createSummary(
                    summaryRequest
            );

        } catch (Exception e) {

            throw new RuntimeException(
                    "AI summary generation failed: "
                    + e.getMessage(),
                    e
            );
        }
    }

    private List<String> readStringList(JsonNode node) {

        List<String> values = new ArrayList<>();

        if (node.isArray()) {
            for (JsonNode item : node) {
                if (!item.asText().isBlank()) {
                    values.add(item.asText());
                }
            }
        }

        return values;
    }
}
