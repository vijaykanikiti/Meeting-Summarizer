
package com.meetmind.meetmindbackend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendPasswordResetOtp(String toEmail, String otp) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(fromEmail);
        message.setTo(toEmail);

        message.setSubject("MeetMind AI - Password Reset OTP");

        message.setText(
            "Hello,\n\n" +
            "We received a request to reset your MeetMind AI password.\n\n" +
            "Your password reset OTP is:\n\n" +
            otp + "\n\n" +
            "This OTP is valid for 5 minutes and can only be used once.\n\n" +
            "If you did not request this OTP, please ignore this email.\n\n" +
            "Regards,\n" +
            "MeetMind AI Team"
        );

        mailSender.send(message);
    }
}
