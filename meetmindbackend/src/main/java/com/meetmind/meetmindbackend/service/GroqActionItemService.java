package com.meetmind.meetmindbackend.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import com.meetmind.meetmindbackend.dto.TranscriptResponse;
import com.meetmind.meetmindbackend.entity.ActionItem;
import com.meetmind.meetmindbackend.repository.ActionItemRepository;

@Service
public class GroqActionItemService {

    private final GroqService groqService;
    private final TranscriptService transcriptService;
    private final ActionItemRepository actionItemRepository;
    private final ObjectMapper objectMapper;

    public GroqActionItemService(
            GroqService groqService,
            TranscriptService transcriptService,
            ActionItemRepository actionItemRepository,
            ObjectMapper objectMapper) {

        this.groqService = groqService;
        this.transcriptService = transcriptService;
        this.actionItemRepository = actionItemRepository;
        this.objectMapper = objectMapper;
    }

    public List<ActionItem> extractActionItems(Long transcriptId) {

        try {
            TranscriptResponse transcript =
                    transcriptService.getTranscriptById(transcriptId);

            if (transcript.getContent() == null
                    || transcript.getContent().isBlank()) {
                throw new RuntimeException("Transcript content is empty.");
            }

            String prompt = """
                    Analyze this meeting transcript and extract only
                    clearly agreed or assigned action items.

                    Return ONLY valid JSON in this format:
                    {
                      "actionItems": [
                        {
                          "title": "Task title",
                          "description": "Task description",
                          "assignedToUserId": null,
                          "dueDate": null,
                          "priority": "MEDIUM"
                        }
                      ]
                    }

                    Rules:
                    - Do not invent tasks or assignments.
                    - assignedToUserId must be null because names
                      in a transcript are not database user IDs.
                    - dueDate must be null if no exact date is mentioned.
                    - Priority must be HIGH, MEDIUM, or LOW.
                    - Return an empty array if there are no action items.

                    TRANSCRIPT:
                    """ + transcript.getContent();

            String aiResponse = groqService.generateResponse(prompt);

            // Remove Markdown code fences if the AI adds them.
            aiResponse = aiResponse
                    .replace("```json", "")
                    .replace("```", "")
                    .trim();

            JsonNode root = objectMapper.readTree(aiResponse);
            JsonNode items = root.path("actionItems");

            List<ActionItem> savedItems = new ArrayList<>();

            if (items.isArray()) {
                for (JsonNode item : items) {

                    ActionItem action = new ActionItem();

                    action.setMeetingId(transcript.getMeetingId());
                    action.setTitle(item.path("title").asText(""));
                    action.setDescription(
                            item.path("description").asText(""));

                    action.setAssignedToUserId(null);

                    String dueDate = item.path("dueDate").asText("");
                    action.setDueDate(
                            dueDate.isBlank() || dueDate.equals("null")
                                    ? null
                                    : java.time.LocalDate.parse(dueDate));

                    String priority =
                            item.path("priority").asText("MEDIUM")
                                    .toUpperCase();

                    if (!List.of("HIGH", "MEDIUM", "LOW")
                            .contains(priority)) {
                        priority = "MEDIUM";
                    }

                    action.setPriority(priority);
                    action.setStatus("PENDING");

                    savedItems.add(actionItemRepository.save(action));
                }
            }

            return savedItems;

        } catch (Exception e) {
            throw new RuntimeException(
                    "AI action item extraction failed: "
                            + e.getMessage(), e);
        }
    }
}