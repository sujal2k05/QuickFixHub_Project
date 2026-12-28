package com.sujal.quickfixhub.controller;

import com.sujal.quickfixhub.model.OrderService;
import com.sujal.quickfixhub.model.Provider;
import com.sujal.quickfixhub.model.User;
import com.sujal.quickfixhub.repository.OrderServiceRepository;
import com.sujal.quickfixhub.repository.ProviderRepository;
import com.sujal.quickfixhub.repository.UserRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Value("${app.admin.email:admin@gmail.com}")
    private String adminEmail;

    @Value("${app.admin.password:admin123}")
    private String adminPassword;

    private final ProviderRepository providerRepository;
    private final UserRepository userRepository;
    private final OrderServiceRepository orderServiceRepository;

    public AdminController(ProviderRepository providerRepository,
                           UserRepository userRepository,
                           OrderServiceRepository orderServiceRepository) {
        this.providerRepository = providerRepository;
        this.userRepository = userRepository;
        this.orderServiceRepository = orderServiceRepository;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> payload, HttpSession session) {
        String email = payload.get("email");
        String password = payload.get("password");

        if (adminEmail.equals(email) && adminPassword.equals(password)) {
            session.setAttribute(AuthController.SESSION_ROLE, "admin");
            session.setAttribute(AuthController.SESSION_ADMIN, email);
            return ResponseEntity.ok(Map.of("admin", email, "role", "admin"));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Invalid credentials. Please try again."));
    }

    private boolean isAdmin(HttpSession session) {
        return "admin".equals(session.getAttribute(AuthController.SESSION_ROLE));
    }

    private ResponseEntity<Map<String, String>> unauthorized() {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Administrator login required."));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> dashboard(HttpSession session) {
        if (!isAdmin(session)) {
            return unauthorized();
        }
        int pendingPartners = 0;
        int approvedPartners = 0;
        int disapprovedPartners = 0;

        for (Provider p : providerRepository.findAll()) {
            if ("pending".equalsIgnoreCase(p.getStatus())) {
                pendingPartners++;
            } else if ("approved".equalsIgnoreCase(p.getStatus())) {
                approvedPartners++;
            } else if ("disapproved".equalsIgnoreCase(p.getStatus())) {
                disapprovedPartners++;
            }
        }

        long totalUsers = userRepository.count();
        long totalOrders = orderServiceRepository.count();

        Map<String, Object> result = new HashMap<>();
        result.put("pendingPartners", pendingPartners);
        result.put("approvedPartners", approvedPartners);
        result.put("disapprovedPartners", disapprovedPartners);
        result.put("totalUsers", totalUsers);
        result.put("totalOrders", totalOrders);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/providers")
    public ResponseEntity<?> providers(
            @RequestParam(value = "status", required = false) String status,
            HttpSession session) {
        if (!isAdmin(session)) {
            return unauthorized();
        }
        List<Provider> all = providerRepository.findAll();
        if (status == null || status.isBlank()) {
            return ResponseEntity.ok(all);
        }

        List<Provider> filtered = new ArrayList<>();
        for (Provider p : all) {
            if (status.equalsIgnoreCase(p.getStatus())) {
                filtered.add(p);
            }
        }
        return ResponseEntity.ok(filtered);
    }

    @PatchMapping("/providers/{contact}/status")
    public ResponseEntity<?> updateProviderStatus(@PathVariable("contact") String contact,
                                                  @RequestBody Map<String, String> payload,
                                                  HttpSession session) {
        if (!isAdmin(session)) {
            return unauthorized();
        }
        String status = payload.get("status");
        if (status == null || status.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Status is required."));
        }

        Provider provider = providerRepository.findById(contact).orElse(null);
        if (provider == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Provider not found."));
        }

        provider.setStatus(status);
        Provider updated = providerRepository.save(provider);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/users")
    public ResponseEntity<?> users(HttpSession session) {
        if (!isAdmin(session)) {
            return unauthorized();
        }
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/orders")
    public ResponseEntity<?> orders(HttpSession session) {
        if (!isAdmin(session)) {
            return unauthorized();
        }
        List<OrderService> allOrders = orderServiceRepository.findAll();
        int approvedCount = 0;
        int completedCount = 0;
        int pendingCount = 0;
        int rejectedCount = 0;

        for (OrderService order : allOrders) {
            String st = order.getStatus() != null ? order.getStatus().toLowerCase() : "pending";
            if ("approved".equals(st)) {
                approvedCount++;
            } else if ("completed".equals(st)) {
                completedCount++;
            } else if ("pending".equals(st)) {
                pendingCount++;
            } else if ("disapproved".equals(st) || "rejected".equals(st)) {
                rejectedCount++;
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("orders", allOrders);
        result.put("totalCount", allOrders.size());
        result.put("approvedCount", approvedCount);
        result.put("completedCount", completedCount);
        result.put("pendingCount", pendingCount);
        result.put("rejectedCount", rejectedCount);
        return ResponseEntity.ok(result);
    }
}
