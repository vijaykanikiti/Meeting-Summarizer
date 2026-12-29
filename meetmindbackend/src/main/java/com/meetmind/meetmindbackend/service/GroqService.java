
package com.meetmind.meetmindbackend.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.meetmind.meetmindbackend.config.GroqConfig;

@Service
public class GroqService {

    private final GroqConfig groqConfig;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public GroqService(
            GroqConfig groqConfig,
            RestTemplate restTemplate,
            ObjectMapper objectMapper) {

        this.groqConfig = groqConfig;
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
    }

    public String generateResponse(String prompt) {

        try {
            String url = groqConfig.getApiUrl()
                    + "/chat/completions";

            HttpHeaders headers = new HttpHeaders();

            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(groqConfig.getApiKey());

            Map<String, String> systemMessage = new HashMap<>();
            systemMessage.put("role", "system");
            systemMessage.put("content",
                    "You are MeetMind AI, an intelligent meeting "
                    + "assistant. Give clear and accurate responses.");

            Map<String, String> userMessage = new HashMap<>();
            userMessage.put("role", "user");
            userMessage.put("content", prompt);

            List<Map<String, String>> messages = new ArrayList<>();
            messages.add(systemMessage);
            messages.add(userMessage);

            Map<String, Object> requestBody = new HashMap<>();

            requestBody.put(
                    "model",
                    groqConfig.getSummaryModel()
            );

            requestBody.put("messages", messages);
            requestBody.put("temperature", 0.3);
            requestBody.put("max_tokens", 2000);

            HttpEntity<Map<String, Object>> request =
                    new HttpEntity<>(requestBody, headers);

            String response = restTemplate.postForObject(
                    url,
                    request,
                    String.class
            );

            JsonNode root = objectMapper.readTree(response);

            return root.path("choices")
                    .get(0)
                    .path("message")
                    .path("content")
                    .asText();

        } catch (HttpStatusCodeException e) {

            throw new RuntimeException(
                    "Groq API error: " + e.getResponseBodyAsString()
            );

        } catch (Exception e) {

            throw new RuntimeException(
                    "AI request failed: " + e.getMessage()
            );
        }
    }
}
