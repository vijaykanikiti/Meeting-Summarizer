package com.meetmind.meetmindbackend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.meetmind.meetmindbackend.entity.Transcript;

public interface TranscriptRepository extends JpaRepository<Transcript, Long> {

    List<Transcript> findByMeetingIdOrderByCreatedAtDesc(Long meetingId);

    List<Transcript> findByRecordingId(Long recordingId);

    List<Transcript> findByContentContainingIgnoreCase(String keyword);
}