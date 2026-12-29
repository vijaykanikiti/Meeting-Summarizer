package com.meetmind.meetmindbackend.service;

import org.springframework.stereotype.Service;

import com.meetmind.meetmindbackend.dto.TranscriptResponse;

@Service
public class GroqEmailService {

    private final GroqService groqService;
    private final TranscriptService transcriptService;

    public GroqEmailService(
            GroqService groqService,
            TranscriptService transcriptService) {

        this.groqService = groqService;
        this.transcriptService = transcriptService;
    }

    public String generateFollowUpEmail(Long transcriptId) {

        try {
            TranscriptResponse transcript =
                    transcriptService.getTranscriptById(transcriptId);

            if (transcript.getContent() == null
                    || transcript.getContent().isBlank()) {
                throw new RuntimeException("Transcript content is empty.");
            }

            String prompt = """
                    You are a professional business communication assistant.

                    Generate a professional meeting follow-up email
                    based only on the meeting transcript below.

                    Include:
                    1. A suitable email subject.
                    2. A polite greeting.
                    3. A short meeting recap.
                    4. Important decisions.
                    5. Agreed action items.
                    6. Next steps.
                    7. A professional closing.

                    Rules:
                    - Do not invent information.
                    - Do not invent names or email addresses.
                    - Do not invent deadlines.
                    - If information is unavailable, omit it.
                    - Use clear and professional language.
                    - Return the complete email only.

                    MEETING TRANSCRIPT:
                    """ + transcript.getContent();

            return groqService.generateResponse(prompt);

        } catch (Exception e) {
            throw new RuntimeException(
                    "Follow-up email generation failed: "
                            + e.getMessage(), e);
        }
    }
}