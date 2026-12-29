
package com.meetmind.meetmindbackend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.meetmind.meetmindbackend.entity.PasswordResetOtp;

public interface PasswordResetOtpRepository
        extends JpaRepository<PasswordResetOtp, Long> {

    Optional<PasswordResetOtp> findByOtpAndUserEmail(
            String otp, String email);

    void deleteByUserId(Long userId);
}
