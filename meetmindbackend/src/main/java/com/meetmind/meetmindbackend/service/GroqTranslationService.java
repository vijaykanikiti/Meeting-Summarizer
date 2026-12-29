package com.meetmind.meetmindbackend.service;

import org.springframework.stereotype.Service;

import com.meetmind.meetmindbackend.dto.TranscriptResponse;

@Service
public class GroqTranslationService {

    private final GroqService groqService;
    private final TranscriptService transcriptService;

    public GroqTranslationService(
            GroqService groqService,
            TranscriptService transcriptService) {

        this.groqService = groqService;
        this.transcriptService = transcriptService;
    }

    public String translateTranscript(
            Long transcriptId, String targetLanguage) {

        try {
            TranscriptResponse transcript =
                    transcriptService.getTranscriptById(transcriptId);

            if (transcript.getContent() == null
                    || transcript.getContent().isBlank()) {
                throw new RuntimeException("Transcript content is empty.");
            }

            if (targetLanguage == null || targetLanguage.isBlank()) {
                throw new RuntimeException(
                        "Target language cannot be empty.");
            }

            String prompt = """
                    You are a professional language translator.

                    Translate the following meeting transcript into """
                    + targetLanguage + """

                    Rules:
                    - Preserve the original meaning.
                    - Do not summarize or omit information.
                    - Preserve speaker labels when present.
                    - Do not add explanations.
                    - Return only the translated transcript.

                    MEETING TRANSCRIPT:
                    """ + transcript.getContent();

            return groqService.generateResponse(prompt);

        } catch (Exception e) {
            throw new RuntimeException(
                    "Transcript translation failed: "
                            + e.getMessage(), e);
        }
    }
}