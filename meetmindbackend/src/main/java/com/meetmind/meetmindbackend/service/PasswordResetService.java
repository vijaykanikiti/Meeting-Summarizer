
package com.meetmind.meetmindbackend.service;

import java.security.SecureRandom;
import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.meetmind.meetmindbackend.entity.User;
import com.meetmind.meetmindbackend.entity.PasswordResetOtp;
import com.meetmind.meetmindbackend.repository.UserRepository;
import com.meetmind.meetmindbackend.repository.PasswordResetOtpRepository;

@Service
public class PasswordResetService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordResetOtpRepository otpRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private final SecureRandom secureRandom = new SecureRandom();

    // STEP 1: Generate and send OTP
    @Transactional
    public void forgotPassword(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new RuntimeException("Email address not found"));

        // Delete previous OTPs
        otpRepository.deleteByUserId(user.getId());

        // Generate 6-digit OTP
        String otp = String.format(
                "%06d",
                secureRandom.nextInt(1000000)
        );

        // OTP expires after 5 minutes
        LocalDateTime expiryDate =
                LocalDateTime.now().plusMinutes(5);

        PasswordResetOtp resetOtp =
                new PasswordResetOtp(user, otp, expiryDate);

        // Save OTP
        otpRepository.save(resetOtp);

        // Send OTP to Gmail
        emailService.sendPasswordResetOtp(
                user.getEmail(), otp
        );
    }

    // STEP 2: Verify OTP
    @Transactional(readOnly = true)
    public void verifyOtp(String email, String otp) {

        PasswordResetOtp resetOtp =
                otpRepository.findByOtpAndUserEmail(otp, email)
                .orElseThrow(() ->
                    new RuntimeException("Invalid OTP"));

        if (resetOtp.isUsed()) {
            throw new RuntimeException("OTP already used");
        }

        if (resetOtp.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("OTP has expired");
        }
    }

    // STEP 3: Reset password using OTP
    @Transactional
    public void resetPassword(
            String email,
            String otp,
            String newPassword) {

        PasswordResetOtp resetOtp =
                otpRepository.findByOtpAndUserEmail(otp, email)
                .orElseThrow(() ->
                    new RuntimeException("Invalid OTP"));

        if (resetOtp.isUsed()) {
            throw new RuntimeException("OTP already used");
        }

        if (resetOtp.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("OTP has expired");
        }

        if (newPassword == null || newPassword.length() < 8) {
            throw new RuntimeException(
                    "Password must contain at least 8 characters");
        }

        User user = resetOtp.getUser();

        user.setPassword(passwordEncoder.encode(newPassword));

        userRepository.save(user);

        // Prevent OTP reuse
        resetOtp.setUsed(true);
        otpRepository.save(resetOtp);
    }
}
