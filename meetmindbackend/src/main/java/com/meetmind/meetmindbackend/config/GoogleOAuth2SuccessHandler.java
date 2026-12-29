
package com.meetmind.meetmindbackend.config;

import java.io.IOException;

import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import com.meetmind.meetmindbackend.dto.UserResponse;
import com.meetmind.meetmindbackend.service.UserService;
import com.fasterxml.jackson.databind.ObjectMapper;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class GoogleOAuth2SuccessHandler
        implements AuthenticationSuccessHandler {

    private final UserService userService;
    private final ObjectMapper objectMapper;

    public GoogleOAuth2SuccessHandler(
            UserService userService,
            ObjectMapper objectMapper) {
        this.userService = userService;
        this.objectMapper = objectMapper;
    }

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication)
            throws IOException, ServletException {

        OAuth2User googleUser =
                (OAuth2User) authentication.getPrincipal();

        String email = googleUser.getAttribute("email");
        String name = googleUser.getAttribute("name");

        // Save or retrieve Google user from MySQL.
        UserResponse user = userService.loginWithGoogle(name, email);

        // Store user details in the HTTP session.
        request.getSession().setAttribute("loggedInUser", user);

        // Redirect to React login page.
        response.sendRedirect(
                "http://localhost:5173/login?google=success"
        );
    }
}
