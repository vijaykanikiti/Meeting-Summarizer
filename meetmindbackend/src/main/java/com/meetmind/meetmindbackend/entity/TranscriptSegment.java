package com.meetmind.meetmindbackend.entity;

import jakarta.persistence.Embeddable;

@Embeddable
public class TranscriptSegment {

    private String speaker;
    private String time;

    @jakarta.persistence.Column(length = 5000)
    private String text;

    public TranscriptSegment() {
    }

    public TranscriptSegment(String speaker, String time, String text) {
        this.speaker = speaker;
        this.time = time;
        this.text = text;
    }

    public String getSpeaker() {
        return speaker;
    }

    public void setSpeaker(String speaker) {
        this.speaker = speaker;
    }

    public String getTime() {
        return time;
    }

    public void setTime(String time) {
        this.time = time;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }
}