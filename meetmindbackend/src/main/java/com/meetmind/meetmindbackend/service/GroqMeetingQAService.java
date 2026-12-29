package com.meetmind.meetmindbackend.service;

import org.springframework.stereotype.Service;

import com.meetmind.meetmindbackend.dto.TranscriptResponse;

@Service
public class GroqMeetingQAService {

    private final GroqService groqService;
    private final TranscriptService transcriptService;

    public GroqMeetingQAService(
            GroqService groqService,
            TranscriptService transcriptService) {

        this.groqService = groqService;
        this.transcriptService = transcriptService;
    }

    public String askQuestion(Long transcriptId, String question) {

        try {
            TranscriptResponse transcript =
                    transcriptService.getTranscriptById(transcriptId);

            if (transcript.getContent() == null
                    || transcript.getContent().isBlank()) {
                throw new RuntimeException("Transcript content is empty.");
            }

            if (question == null || question.isBlank()) {
                throw new RuntimeException("Question cannot be empty.");
            }

            String prompt = """
                    You are an AI meeting assistant.

                    Answer the user's question using ONLY the
                    meeting transcript provided below.

                    Rules:
                    - Do not invent information.
                    - If the answer is not available, clearly say
                      that it was not mentioned in the meeting.
                    - Keep the answer clear and easy to understand.
                    - Use bullet points when appropriate.

                    MEETING TRANSCRIPT:
                    """ + transcript.getContent()
                    + "\n\nUSER QUESTION:\n" + question;

            return groqService.generateResponse(prompt);

        } catch (Exception e) {
            throw new RuntimeException(
                    "Meeting question answering failed: "
                            + e.getMessage(), e);
        }
    }
}