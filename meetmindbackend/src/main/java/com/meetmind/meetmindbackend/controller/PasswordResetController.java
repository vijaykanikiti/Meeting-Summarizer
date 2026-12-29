
package com.meetmind.meetmindbackend.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.meetmind.meetmindbackend.service.PasswordResetService;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
public class PasswordResetController {

    private final PasswordResetService passwordResetService;

    public PasswordResetController(
            PasswordResetService passwordResetService) {
        this.passwordResetService = passwordResetService;
    }

    // STEP 1: Send OTP
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(
            @RequestBody Map<String, String> request) {

        passwordResetService.forgotPassword(
                request.get("email"));

        return ResponseEntity.ok(
                Map.of("message", "OTP sent successfully to your email"));
    }

    // STEP 2: Verify OTP
    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(
            @RequestBody Map<String, String> request) {

        passwordResetService.verifyOtp(
                request.get("email"),
                request.get("otp"));

        return ResponseEntity.ok(
                Map.of("message", "OTP verified successfully"));
    }

    // STEP 3: Reset Password
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(
            @RequestBody Map<String, String> request) {

        passwordResetService.resetPassword(
                request.get("email"),
                request.get("otp"),
                request.get("newPassword"));

        return ResponseEntity.ok(
                Map.of("message", "Password reset successfully"));
    }
}
