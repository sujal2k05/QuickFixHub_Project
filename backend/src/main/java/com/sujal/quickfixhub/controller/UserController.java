package com.sujal.quickfixhub.controller;

import com.sujal.quickfixhub.model.OrderService;
import com.sujal.quickfixhub.model.User;
import com.sujal.quickfixhub.repository.OrderServiceRepository;
import com.sujal.quickfixhub.repository.UserRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;
    private final OrderServiceRepository orderServiceRepository;

    public UserController(UserRepository userRepository, OrderServiceRepository orderServiceRepository) {
        this.userRepository = userRepository;
        this.orderServiceRepository = orderServiceRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        if (user.getContact() == null || user.getContact().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Mobile number is required."));
        }
        if (user.getPassword() == null || user.getPassword().length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "Password must be at least 6 characters."));
        }
        if (userRepository.existsById(user.getContact())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "An account with this mobile number already exists."));
        }

        User saved = userRepository.save(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> payload, HttpSession session) {
        String contact = payload.get("contact");
        String password = payload.get("password");

        if (contact == null || password == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Invalid contact or password"));
        }

        User user = userRepository.findById(contact).orElse(null);
        if (user != null && password.equals(user.getPassword())) {
            session.setAttribute(AuthController.SESSION_ROLE, "user");
            session.setAttribute(AuthController.SESSION_USER_NAME, user.getName());
            session.setAttribute(AuthController.SESSION_USER_CONTACT, user.getContact());
            return ResponseEntity.ok(user);
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Invalid contact or password"));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> dashboard(HttpSession session) {
        String role = (String) session.getAttribute(AuthController.SESSION_ROLE);
        if (!"user".equals(role)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Please login as a customer."));
        }

        String userContact = (String) session.getAttribute(AuthController.SESSION_USER_CONTACT);
        String userName = (String) session.getAttribute(AuthController.SESSION_USER_NAME);

        int pendingCount = 0;
        int approvedCount = 0;
        int completedCount = 0;
        int disapprovedCount = 0;
        int totalCount = 0;
        List<OrderService> recentOrders = new ArrayList<>();

        for (OrderService order : orderServiceRepository.findAll()) {
            if (matchesUser(order, userContact, userName)) {
                totalCount++;
                String st = order.getStatus() != null ? order.getStatus().toLowerCase() : "pending";
                if ("pending".equals(st)) {
                    pendingCount++;
                } else if ("approved".equals(st)) {
                    approvedCount++;
                } else if ("completed".equals(st)) {
                    completedCount++;
                } else if ("disapproved".equals(st)) {
                    disapprovedCount++;
                }
                if (recentOrders.size() < 5) {
                    recentOrders.add(order);
                }
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("name", userName);
        result.put("contact", userContact);
        result.put("pendingCount", pendingCount);
        result.put("approvedCount", approvedCount);
        result.put("completedCount", completedCount);
        result.put("disapprovedCount", disapprovedCount);
        result.put("totalCount", totalCount);
        result.put("recentOrders", recentOrders);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/orders")
    public ResponseEntity<?> orders(@RequestParam(value = "status", required = false) String status,
                                    HttpSession session) {
        String role = (String) session.getAttribute(AuthController.SESSION_ROLE);
        String userContact = (String) session.getAttribute(AuthController.SESSION_USER_CONTACT);
        String userName = (String) session.getAttribute(AuthController.SESSION_USER_NAME);

        if (!"user".equals(role)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Please login as a customer."));
        }

        List<OrderService> filtered = new ArrayList<>();
        for (OrderService order : orderServiceRepository.findAll()) {
            if (!matchesUser(order, userContact, userName)) {
                continue;
            }
            if (status == null || status.isBlank() || status.equalsIgnoreCase(order.getStatus())) {
                filtered.add(order);
            }
        }

        return ResponseEntity.ok(filtered);
    }

    private boolean matchesUser(OrderService order, String userContact, String userName) {
        if (userContact != null && userContact.equals(order.getUserContact())) {
            return true;
        }
        return userName != null && userName.equalsIgnoreCase(order.getUserName());
    }
}
