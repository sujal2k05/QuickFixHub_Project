package com.sujal.quickfixhub.controller;

import com.sujal.quickfixhub.model.Provider;
import com.sujal.quickfixhub.model.User;
import com.sujal.quickfixhub.repository.ProviderRepository;
import com.sujal.quickfixhub.repository.UserRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    public static final String SESSION_ROLE = "role";
    public static final String SESSION_USER_CONTACT = "userContact";
    public static final String SESSION_USER_NAME = "userName";
    public static final String SESSION_PROVIDER_CONTACT = "providerContact";
    public static final String SESSION_PROVIDER_NAME = "providerName";
    public static final String SESSION_ADMIN = "admin";

    private final UserRepository userRepository;
    private final ProviderRepository providerRepository;

    public AuthController(UserRepository userRepository, ProviderRepository providerRepository) {
        this.userRepository = userRepository;
        this.providerRepository = providerRepository;
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> me(HttpSession session) {
        Map<String, Object> response = new HashMap<>();
        String role = (String) session.getAttribute(SESSION_ROLE);
        response.put("role", role);

        if ("user".equals(role)) {
            String contact = (String) session.getAttribute(SESSION_USER_CONTACT);
            User user = contact != null ? userRepository.findById(contact).orElse(null) : null;
            response.put("user", user);
            response.put("name", session.getAttribute(SESSION_USER_NAME));
            response.put("contact", contact);
        } else if ("provider".equals(role)) {
            String contact = (String) session.getAttribute(SESSION_PROVIDER_CONTACT);
            Provider provider = contact != null ? providerRepository.findById(contact).orElse(null) : null;
            response.put("provider", provider);
            response.put("name", session.getAttribute(SESSION_PROVIDER_NAME));
            response.put("contact", contact);
        } else if ("admin".equals(role)) {
            response.put("admin", session.getAttribute(SESSION_ADMIN));
            response.put("name", session.getAttribute(SESSION_ADMIN));
        }

        return ResponseEntity.ok(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(HttpSession session) {
        session.invalidate();
        return ResponseEntity.ok(Map.of("message", "Logged out successfully."));
    }
}
