package com.meetmind.meetmindbackend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {

    @GetMapping("/")
    public String home() {
        return "MeetMind AI Backend is running!";
    }

    @GetMapping("/api/health")
    public String health() {
        return "OK";
    }
}
