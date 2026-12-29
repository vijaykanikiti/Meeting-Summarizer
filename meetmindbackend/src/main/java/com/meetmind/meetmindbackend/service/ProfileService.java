package com.meetmind.meetmindbackend.service;

import com.meetmind.meetmindbackend.dto.ProfileRequest;
import com.meetmind.meetmindbackend.dto.ProfileResponse;
import com.meetmind.meetmindbackend.entity.User;
import com.meetmind.meetmindbackend.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.*;
import java.util.Set;
import java.util.UUID;

@Service
public class ProfileService {

    private final UserRepository userRepository;
    private final Path pictureDirectory;

    private static final Set<String> ALLOWED_EXTENSIONS =
            Set.of("jpg", "jpeg", "png", "webp");

    public ProfileService(
            UserRepository userRepository,
            @Value("${meetmind.profile-picture.directory:uploads/profile-pictures}")
            String directory) {

        this.userRepository = userRepository;
        this.pictureDirectory = Paths.get(directory)
                .toAbsolutePath().normalize();
    }

    public ProfileResponse getProfile(Long userId) {
        return convertToResponse(findUser(userId));
    }

    public ProfileResponse updateProfile(
            Long userId, ProfileRequest request) {

        User user = findUser(userId);

        if (request.getName() == null ||
                request.getName().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Name is required");
        }

        user.setName(request.getName().trim());
        user.setDepartment(request.getDepartment());
        user.setBio(request.getBio());

        return convertToResponse(userRepository.save(user));
    }

    public ProfileResponse uploadPicture(
            Long userId, MultipartFile file) {

        User user = findUser(userId);

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Please select a picture");
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Picture size cannot exceed 5 MB");
        }

        String originalName = file.getOriginalFilename();

        if (originalName == null || originalName.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid file name");
        }

        String extension = originalName.substring(
                originalName.lastIndexOf('.') + 1).toLowerCase();

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only JPG, JPEG, PNG and WEBP images are allowed");
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !Set.of("image/jpeg", "image/png", "image/webp")
                        .contains(contentType.toLowerCase())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid image content type");
        }

        try {
            Files.createDirectories(pictureDirectory);

            String storedName = UUID.randomUUID() + "." + extension;

            Path destination = pictureDirectory.resolve(storedName)
                    .normalize();

            if (!destination.startsWith(pictureDirectory)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid file path");
            }

            Files.copy(file.getInputStream(), destination);

            String oldPath = user.getProfilePicturePath();

            user.setProfilePicturePath(destination.toString());
            User savedUser = userRepository.save(user);

            // Remove the previous picture after the database update succeeds.
            if (oldPath != null && !oldPath.isBlank()) {
                try {
                    Files.deleteIfExists(Paths.get(oldPath));
                } catch (IOException ignored) {
                    // Old picture cleanup can be retried later.
                }
            }

            return convertToResponse(savedUser);

        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to upload profile picture");
        }
    }

    public byte[] getPicture(Long userId) {

        User user = findUser(userId);

        if (user.getProfilePicturePath() == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Profile picture not found");
        }

        try {
            Path path = Paths.get(user.getProfilePicturePath())
                    .toAbsolutePath().normalize();

            if (!path.startsWith(pictureDirectory) ||
                    !Files.exists(path) ||
                    !Files.isRegularFile(path)) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Profile picture not found");
            }

            return Files.readAllBytes(path);

        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to read profile picture");
        }
    }

    public void deletePicture(Long userId) {

        User user = findUser(userId);

        String oldPath = user.getProfilePicturePath();

        if (oldPath == null || oldPath.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Profile picture not found");
        }

        user.setProfilePicturePath(null);
        userRepository.save(user);

        try {
            Path path = Paths.get(oldPath).toAbsolutePath().normalize();

            if (path.startsWith(pictureDirectory)) {
                Files.deleteIfExists(path);
            }
        } catch (IOException ignored) {
            // Database reference is already removed.
        }
    }

    private User findUser(Long userId) {

        return userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));
    }

    private ProfileResponse convertToResponse(User user) {

        String pictureUrl = user.getProfilePicturePath() == null
                ? null
                : "/api/profiles/" + user.getId() + "/picture";

        return new ProfileResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getDepartment(),
                user.getBio(),
                user.getStatus(),
                pictureUrl,
                user.getCreatedAt()
        );
    }
}