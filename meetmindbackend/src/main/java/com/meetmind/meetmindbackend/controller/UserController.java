
package com.meetmind.meetmindbackend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.meetmind.meetmindbackend.dto.LoginRequest;
import com.meetmind.meetmindbackend.dto.RegisterRequest;
import com.meetmind.meetmindbackend.dto.UserResponse;
import com.meetmind.meetmindbackend.service.UserService;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Registration API
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse registerUser(@RequestBody RegisterRequest request) {
        return userService.registerUser(request);
    }

    // Login API
    @PostMapping("/login")
    public UserResponse loginUser(@RequestBody LoginRequest request) {
        return userService.loginUser(request);
    }

    // Get All Users API
    @GetMapping
    public List<UserResponse> getAllUsers() {
        return userService.getAllUsers();
    }

    // Get User By ID API
    @GetMapping("/{id}")
    public UserResponse getUserById(@PathVariable Long id) {
        return userService.getUserById(id);
    }

    // Update User API
    @PutMapping("/{id}")
    public UserResponse updateUser(
            @PathVariable Long id,
            @RequestBody RegisterRequest request) {
        return userService.updateUser(id, request);
    }

    // Delete User API
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
    }
}
