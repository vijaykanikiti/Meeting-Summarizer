package com.meetmind.meetmindbackend.dto;

public class TranscriptSegmentDTO {

    private String speaker;
    private String time;
    private String text;

    public TranscriptSegmentDTO() {
    }

    public TranscriptSegmentDTO(String speaker, String time, String text) {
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