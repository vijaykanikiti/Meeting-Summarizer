
package com.meetmind.meetmindbackend.service;

import java.util.List;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.meetmind.meetmindbackend.dto.LoginRequest;
import com.meetmind.meetmindbackend.dto.RegisterRequest;
import com.meetmind.meetmindbackend.dto.UserResponse;
import com.meetmind.meetmindbackend.entity.User;
import com.meetmind.meetmindbackend.repository.UserRepository;
import java.security.SecureRandom;
import java.util.Base64;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder =
            new BCryptPasswordEncoder();

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // User Registration
    public UserResponse registerUser(RegisterRequest request) {

        if (request.getName() == null || request.getName().isBlank()
                || request.getEmail() == null || request.getEmail().isBlank()
                || request.getPassword() == null || request.getPassword().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Name, email and password are required");
        }

        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email already registered");
        }

        String role = request.getRole() == null
                ? "MEMBER"
                : request.getRole().trim().toUpperCase(Locale.ROOT);

        // Public registration cannot create Admin accounts.
        if (!role.equals("MEMBER") && !role.equals("ORGANIZER")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Role must be MEMBER or ORGANIZER");
        }

        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);
        user.setDepartment(request.getDepartment());
        user.setStatus("Active");

        User savedUser = userRepository.save(user);

        return new UserResponse(savedUser);
    }

    // User Login
    public UserResponse loginUser(LoginRequest request) {

        if (request.getEmail() == null || request.getPassword() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Email and password are required");
        }

        User user = userRepository.findByEmail(
                request.getEmail().trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        if (!"Active".equalsIgnoreCase(user.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Your account is inactive");
        }

        return new UserResponse(user);
    }

    // Get All Users
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(UserResponse::new)
                .toList();
    }

    // Get User By ID
    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        return new UserResponse(user);
    }

    // Update User
    public UserResponse updateUser(Long id, RegisterRequest request) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        if (request.getName() != null && !request.getName().isBlank()) {
            user.setName(request.getName().trim());
        }

        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            String email = request.getEmail().trim().toLowerCase(Locale.ROOT);

            if (!email.equals(user.getEmail())
                    && userRepository.existsByEmail(email)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT, "Email already registered");
            }

            user.setEmail(email);
        }

        if (request.getDepartment() != null) {
            user.setDepartment(request.getDepartment());
        }

        if (request.getRole() != null && !request.getRole().isBlank()) {
            String role = request.getRole().trim().toUpperCase(Locale.ROOT);

            if (!role.equals("ADMIN") && !role.equals("MEMBER")
                    && !role.equals("ORGANIZER")) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid user role");
            }

            user.setRole(role);
        }

        User updatedUser = userRepository.save(user);
        return new UserResponse(updatedUser);
    }

    // Delete User
    public void deleteUser(Long id) {

        if (!userRepository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found");
        }

        userRepository.deleteById(id);
    }
    
 // Google Login
    public UserResponse loginWithGoogle(String name, String email) {

        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Google email is required"
            );
        }

        String normalizedEmail =
                email.trim().toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseGet(() -> {

                    User newUser = new User();

                    newUser.setName(
                            name == null || name.isBlank()
                                    ? normalizedEmail
                                    : name.trim()
                    );

                    newUser.setEmail(normalizedEmail);

                    // Generate an unusable random local password.
                    String randomPassword = Base64.getEncoder()
                            .encodeToString(
                                    new SecureRandom().generateSeed(32)
                            );

                    newUser.setPassword(
                            passwordEncoder.encode(randomPassword)
                    );

                    newUser.setRole("MEMBER");
                    newUser.setStatus("Active");

                    return userRepository.save(newUser);
                });

        if (!"Active".equalsIgnoreCase(user.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Your account is inactive"
            );
        }

        return new UserResponse(user);
    }
}
