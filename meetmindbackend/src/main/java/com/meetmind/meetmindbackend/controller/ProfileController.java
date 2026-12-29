package com.meetmind.meetmindbackend.controller;

import com.meetmind.meetmindbackend.dto.ProfileRequest;
import com.meetmind.meetmindbackend.dto.ProfileResponse;
import com.meetmind.meetmindbackend.service.ProfileService;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/profiles")
@CrossOrigin(origins = "http://localhost:5173")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping("/{userId}")
    public ProfileResponse getProfile(@PathVariable Long userId) {
        return profileService.getProfile(userId);
    }

    @PutMapping("/{userId}")
    public ProfileResponse updateProfile(
            @PathVariable Long userId,
            @RequestBody ProfileRequest request) {
        return profileService.updateProfile(userId, request);
    }

    @PostMapping(
            value = "/{userId}/picture",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ProfileResponse uploadPicture(
            @PathVariable Long userId,
            @RequestParam("file") MultipartFile file) {
        return profileService.uploadPicture(userId, file);
    }

    @GetMapping("/{userId}/picture")
    public ResponseEntity<byte[]> getPicture(
            @PathVariable Long userId) {

        byte[] image = profileService.getPicture(userId);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                .body(image);
    }

    @DeleteMapping("/{userId}/picture")
    public String deletePicture(@PathVariable Long userId) {
        profileService.deletePicture(userId);
        return "Profile picture deleted successfully";
    }
}