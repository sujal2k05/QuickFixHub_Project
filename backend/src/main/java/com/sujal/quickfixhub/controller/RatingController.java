package com.sujal.quickfixhub.controller;

import com.sujal.quickfixhub.model.OrderService;
import com.sujal.quickfixhub.model.Rating;
import com.sujal.quickfixhub.repository.OrderServiceRepository;
import com.sujal.quickfixhub.repository.RatingRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ratings")
public class RatingController {

    private static final DateTimeFormatter TS_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final RatingRepository ratingRepository;
    private final OrderServiceRepository orderServiceRepository;

    public RatingController(RatingRepository ratingRepository,
                            OrderServiceRepository orderServiceRepository) {
        this.ratingRepository = ratingRepository;
        this.orderServiceRepository = orderServiceRepository;
    }

    @PostMapping
    public ResponseEntity<?> submitRating(@RequestBody Map<String, Object> payload,
                                          HttpSession session) {
        String role = (String) session.getAttribute(AuthController.SESSION_ROLE);
        String userContact = (String) session.getAttribute(AuthController.SESSION_USER_CONTACT);
        String userName = (String) session.getAttribute(AuthController.SESSION_USER_NAME);

        if (!"user".equals(role) || userContact == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Please login as a customer to rate a provider."));
        }

        int orderId;
        int stars;
        try {
            orderId = Integer.parseInt(String.valueOf(payload.get("orderId")));
            stars = Integer.parseInt(String.valueOf(payload.get("stars")));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Valid orderId and star rating (1-5) are required."));
        }

        if (stars < 1 || stars > 5) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Rating must be between 1 and 5 stars."));
        }

        OrderService order = orderServiceRepository.findById(orderId).orElse(null);
        if (order == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Order not found."));
        }

        boolean ownsOrder = userContact.equals(order.getUserContact())
                || (userName != null && userName.equalsIgnoreCase(order.getUserName()));
        if (!ownsOrder) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "You can only rate your own bookings."));
        }

        if (!"approved".equalsIgnoreCase(order.getStatus())
                && !"completed".equalsIgnoreCase(order.getStatus())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "You can only rate confirmed or completed bookings."));
        }

        String review = payload.get("review") != null ? String.valueOf(payload.get("review")).trim() : "";
        if (review.length() > 1000) {
            review = review.substring(0, 1000);
        }

        Rating rating = ratingRepository.findByOrderId(orderId).orElseGet(Rating::new);
        rating.setOrderId(orderId);
        rating.setUserContact(userContact);
        rating.setUserName(userName != null ? userName : order.getUserName());
        rating.setProviderContact(order.getServiceProviderContact());
        rating.setProviderName(order.getServiceProviderName());
        rating.setStars(stars);
        rating.setReview(review);
        rating.setCreatedAt(LocalDateTime.now().format(TS_FORMAT));

        Rating saved = ratingRepository.save(rating);

        Map<String, Object> summary = buildProviderSummary(order.getServiceProviderContact());
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Thank you for rating " + order.getServiceProviderName() + "!");
        response.put("rating", saved);
        response.put("averageRating", summary.get("averageRating"));
        response.put("ratingCount", summary.get("ratingCount"));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/provider/{contact}")
    public ResponseEntity<Map<String, Object>> getProviderRatings(@PathVariable("contact") String contact) {
        return ResponseEntity.ok(buildProviderSummary(contact));
    }

    @GetMapping("/provider-me")
    public ResponseEntity<?> getMyProviderRatings(HttpSession session) {
        String role = (String) session.getAttribute(AuthController.SESSION_ROLE);
        String providerContact = (String) session.getAttribute(AuthController.SESSION_PROVIDER_CONTACT);

        if (!"provider".equals(role) || providerContact == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Provider login required."));
        }

        return ResponseEntity.ok(buildProviderSummary(providerContact));
    }

    @GetMapping("/my")
    public ResponseEntity<?> getMyRatings(HttpSession session) {
        String role = (String) session.getAttribute(AuthController.SESSION_ROLE);
        String userContact = (String) session.getAttribute(AuthController.SESSION_USER_CONTACT);

        if (!"user".equals(role) || userContact == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Customer login required."));
        }

        return ResponseEntity.ok(ratingRepository.findByUserContact(userContact));
    }

    @GetMapping("/summaries")
    public ResponseEntity<Map<String, Map<String, Object>>> getAllSummaries() {
        Map<String, List<Integer>> grouped = new HashMap<>();
        for (Rating r : ratingRepository.findAll()) {
            if (r.getProviderContact() == null || r.getProviderContact().isBlank()) {
                continue;
            }
            grouped.computeIfAbsent(r.getProviderContact(), k -> new ArrayList<>()).add(r.getStars());
        }

        Map<String, Map<String, Object>> result = new HashMap<>();
        for (Map.Entry<String, List<Integer>> entry : grouped.entrySet()) {
            List<Integer> starsList = entry.getValue();
            double avg = starsList.stream().mapToInt(Integer::intValue).average().orElse(0.0);
            double rounded = Math.round(avg * 10.0) / 10.0;
            Map<String, Object> info = new HashMap<>();
            info.put("averageRating", rounded);
            info.put("ratingCount", starsList.size());
            result.put(entry.getKey(), info);
        }

        return ResponseEntity.ok(result);
    }

    private Map<String, Object> buildProviderSummary(String providerContact) {
        List<Rating> ratings = providerContact != null
                ? ratingRepository.findByProviderContactOrderByIdDesc(providerContact)
                : List.of();

        double avg = ratings.stream().mapToInt(Rating::getStars).average().orElse(0.0);
        double rounded = Math.round(avg * 10.0) / 10.0;

        Map<String, Object> summary = new HashMap<>();
        summary.put("averageRating", rounded);
        summary.put("ratingCount", ratings.size());
        summary.put("ratings", ratings);
        return summary;
    }
}
