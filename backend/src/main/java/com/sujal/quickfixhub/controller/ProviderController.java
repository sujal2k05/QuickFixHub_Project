package com.sujal.quickfixhub.controller;

import com.sujal.quickfixhub.model.OrderService;
import com.sujal.quickfixhub.model.Provider;
import com.sujal.quickfixhub.repository.OrderServiceRepository;
import com.sujal.quickfixhub.repository.ProviderRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/providers")
public class ProviderController {

    private static final DateTimeFormatter ISO_DATE = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    private final ProviderRepository providerRepository;
    private final OrderServiceRepository orderServiceRepository;

    public ProviderController(ProviderRepository providerRepository,
                              OrderServiceRepository orderServiceRepository) {
        this.providerRepository = providerRepository;
        this.orderServiceRepository = orderServiceRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Provider provider) {
        if (provider.getContact() == null || provider.getContact().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Phone number is required."));
        }
        if (provider.getPassword() == null || provider.getPassword().length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "Password must be at least 6 characters."));
        }
        if (providerRepository.existsById(provider.getContact())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "A partner account with this phone number already exists."));
        }

        provider.setStatus("pending");
        Provider saved = providerRepository.save(provider);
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

        Provider provider = providerRepository.findById(contact).orElse(null);
        if (provider != null && password.equals(provider.getPassword())) {
            session.setAttribute(AuthController.SESSION_ROLE, "provider");
            session.setAttribute(AuthController.SESSION_PROVIDER_NAME, provider.getName());
            session.setAttribute(AuthController.SESSION_PROVIDER_CONTACT, provider.getContact());
            return ResponseEntity.ok(provider);
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Invalid contact or password"));
    }

    @GetMapping("/search")
    public ResponseEntity<List<Provider>> search(@RequestParam("category") String category,
                                                 @RequestParam("pincode") String pincode) {
        List<Provider> providers = providerRepository
                .findByCategoryAndPincodeAndStatusIgnoreCase(category, pincode, "approved");
        return ResponseEntity.ok(providers);
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> dashboard(HttpSession session) {
        if (!"provider".equals(session.getAttribute(AuthController.SESSION_ROLE))) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Provider not logged in."));
        }

        String providerName = (String) session.getAttribute(AuthController.SESSION_PROVIDER_NAME);
        String providerContact = (String) session.getAttribute(AuthController.SESSION_PROVIDER_CONTACT);

        String providerStatus = "Approved & Active";
        String providerTrade = "Verified Professional";

        if (providerContact != null) {
            Provider prov = providerRepository.findById(providerContact).orElse(null);
            if (prov != null) {
                if (prov.getStatus() != null && !prov.getStatus().isEmpty()) {
                    providerStatus = prov.getStatus().substring(0, 1).toUpperCase()
                            + prov.getStatus().substring(1);
                }
                if (prov.getCategory() != null) {
                    providerTrade = prov.getCategory();
                }
            }
        }

        LocalDate today = LocalDate.now();
        LocalDate sevenDaysAgo = today.minusDays(6);
        String todayStr = today.format(ISO_DATE);

        int todayOrdersCount = 0;
        int weekOrdersCount = 0;
        int completedOrdersCount = 0;
        int allProviderOrdersCount = 0;

        for (OrderService order : orderServiceRepository.findAll()) {
            if (matchesProvider(order, providerContact, providerName)) {
                allProviderOrdersCount++;
                if ("completed".equalsIgnoreCase(order.getStatus())) {
                    completedOrdersCount++;
                }
                if (todayStr.equals(order.getDate())) {
                    todayOrdersCount++;
                }
                if (isWithinRange(order.getDate(), sevenDaysAgo, today)) {
                    weekOrdersCount++;
                }
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("name", providerName);
        result.put("contact", providerContact);
        result.put("status", providerStatus);
        result.put("category", providerTrade);
        result.put("todayOrdersCount", todayOrdersCount);
        result.put("weekOrdersCount", weekOrdersCount);
        result.put("completedOrdersCount", completedOrdersCount);
        result.put("allProviderOrdersCount", allProviderOrdersCount);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/orders")
    public ResponseEntity<?> allOrders(HttpSession session) {
        if (!"provider".equals(session.getAttribute(AuthController.SESSION_ROLE))) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Provider not logged in."));
        }

        String providerName = (String) session.getAttribute(AuthController.SESSION_PROVIDER_NAME);
        String providerContact = (String) session.getAttribute(AuthController.SESSION_PROVIDER_CONTACT);

        List<OrderService> filtered = new ArrayList<>();
        for (OrderService order : orderServiceRepository.findAll()) {
            if (matchesProvider(order, providerContact, providerName)) {
                filtered.add(order);
            }
        }

        return ResponseEntity.ok(Map.of("provider", providerName, "orders", filtered));
    }

    @GetMapping("/orders/today")
    public ResponseEntity<?> todayOrders(HttpSession session) {
        if (!"provider".equals(session.getAttribute(AuthController.SESSION_ROLE))) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Provider not logged in."));
        }

        String providerName = (String) session.getAttribute(AuthController.SESSION_PROVIDER_NAME);
        String providerContact = (String) session.getAttribute(AuthController.SESSION_PROVIDER_CONTACT);
        String todayStr = LocalDate.now().format(ISO_DATE);

        List<OrderService> filtered = new ArrayList<>();
        for (OrderService order : orderServiceRepository.findAll()) {
            if (matchesProvider(order, providerContact, providerName)
                    && todayStr.equals(order.getDate())) {
                filtered.add(order);
            }
        }

        return ResponseEntity.ok(Map.of("provider", providerName, "orders", filtered));
    }

    @GetMapping("/orders/last7days")
    public ResponseEntity<?> last7DaysOrders(HttpSession session) {
        if (!"provider".equals(session.getAttribute(AuthController.SESSION_ROLE))) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Provider not logged in."));
        }

        String providerName = (String) session.getAttribute(AuthController.SESSION_PROVIDER_NAME);
        String providerContact = (String) session.getAttribute(AuthController.SESSION_PROVIDER_CONTACT);

        LocalDate today = LocalDate.now();
        LocalDate sevenDaysAgo = today.minusDays(6);

        List<OrderService> filtered = new ArrayList<>();
        for (OrderService order : orderServiceRepository.findAll()) {
            if (matchesProvider(order, providerContact, providerName)
                    && isWithinRange(order.getDate(), sevenDaysAgo, today)) {
                filtered.add(order);
            }
        }

        return ResponseEntity.ok(Map.of("provider", providerName, "orders", filtered));
    }

    private boolean matchesProvider(OrderService order, String providerContact, String providerName) {
        if (providerContact != null && providerContact.equals(order.getServiceProviderContact())) {
            return true;
        }
        return providerName != null && order.getServiceProviderName() != null
                && providerName.equalsIgnoreCase(order.getServiceProviderName());
    }

    private boolean isWithinRange(String dateStr, LocalDate start, LocalDate end) {
        if (dateStr == null || dateStr.isBlank()) {
            return false;
        }
        try {
            LocalDate orderDate = LocalDate.parse(dateStr, ISO_DATE);
            return !orderDate.isBefore(start) && !orderDate.isAfter(end);
        } catch (Exception e) {
            return false;
        }
    }
}
