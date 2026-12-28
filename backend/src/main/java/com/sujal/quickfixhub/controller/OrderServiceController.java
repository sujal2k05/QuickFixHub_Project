package com.sujal.quickfixhub.controller;

import com.sujal.quickfixhub.model.OrderService;
import com.sujal.quickfixhub.model.Provider;
import com.sujal.quickfixhub.model.User;
import com.sujal.quickfixhub.repository.OrderServiceRepository;
import com.sujal.quickfixhub.repository.ProviderRepository;
import com.sujal.quickfixhub.repository.UserRepository;
import com.sujal.quickfixhub.service.FileStorageService;
import com.sujal.quickfixhub.service.InvoiceDataService;
import com.sujal.quickfixhub.service.InvoicePdfService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/orders")
public class OrderServiceController {

    private static final DateTimeFormatter TS_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
    private static final Set<String> VALID_STATUSES = Set.of("pending", "approved", "disapproved", "completed");
    private static final Set<String> RELEASED_STATUSES = Set.of("disapproved", "rejected", "cancelled");

    private final OrderServiceRepository orderServiceRepository;
    private final UserRepository userRepository;
    private final ProviderRepository providerRepository;
    private final FileStorageService fileStorageService;
    private final InvoicePdfService invoicePdfService;
    private final InvoiceDataService invoiceDataService;

    public OrderServiceController(OrderServiceRepository orderServiceRepository,
                                  UserRepository userRepository,
                                  ProviderRepository providerRepository,
                                  FileStorageService fileStorageService,
                                  InvoicePdfService invoicePdfService,
                                  InvoiceDataService invoiceDataService) {
        this.orderServiceRepository = orderServiceRepository;
        this.userRepository = userRepository;
        this.providerRepository = providerRepository;
        this.fileStorageService = fileStorageService;
        this.invoicePdfService = invoicePdfService;
        this.invoiceDataService = invoiceDataService;
    }

    @GetMapping("/booked-slots")
    public ResponseEntity<Map<String, Object>> getBookedSlots(
            @RequestParam("providerContact") String providerContact,
            @RequestParam("date") String date) {
        List<OrderService> existing = orderServiceRepository
                .findByServiceProviderContactAndDate(providerContact, date);

        List<String> bookedTimes = existing.stream()
                .filter(o -> !RELEASED_STATUSES.contains(safeLower(o.getStatus())))
                .map(OrderService::getTime)
                .filter(t -> t != null && !t.isBlank())
                .map(this::normalizeTime)
                .distinct()
                .sorted()
                .toList();

        Provider provider = providerRepository.findById(providerContact).orElse(null);
        Map<String, Object> response = new HashMap<>();
        response.put("bookedTimes", bookedTimes);
        response.put("openTime", provider != null ? provider.getOpenTime() : null);
        response.put("closeTime", provider != null ? provider.getCloseTime() : null);
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody Map<String, String> payload, HttpSession session) {
        String role = (String) session.getAttribute(AuthController.SESSION_ROLE);
        String userContact = (String) session.getAttribute(AuthController.SESSION_USER_CONTACT);

        if (!"user".equals(role) || userContact == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Please login before booking a service."));
        }

        User user = userRepository.findById(userContact).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Please login before booking a service."));
        }

        String providerContact = trim(payload.get("serviceProviderContact"));
        String date = trim(payload.get("date"));
        String time = normalizeTime(trim(payload.get("time")));

        if (providerContact.isEmpty() || date.isEmpty() || time.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Provider, date, and preferred time are required."));
        }

        Provider provider = providerRepository.findById(providerContact).orElse(null);
        if (provider == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Selected service provider could not be found."));
        }
        if (!"approved".equalsIgnoreCase(provider.getStatus())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Only approved service providers can accept bookings."));
        }

        // Enforce provider working hours
        String hoursError = validateWorkingHours(provider, time);
        if (hoursError != null) {
            return ResponseEntity.badRequest().body(Map.of("error", hoursError));
        }

        // Prevent double-booking on same provider + date + time
        List<OrderService> existing = orderServiceRepository
                .findByServiceProviderContactAndDate(providerContact, date);
        boolean slotTaken = existing.stream()
                .filter(o -> !RELEASED_STATUSES.contains(safeLower(o.getStatus())))
                .anyMatch(o -> time.equals(normalizeTime(o.getTime())));
        if (slotTaken) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error",
                            "This time slot (" + time + " on " + date + ") is already booked for "
                                    + provider.getName() + ". Please pick another time."));
        }

        OrderService order = new OrderService();
        order.setUserName(user.getName());
        order.setUserContact(user.getContact());
        order.setEmail(user.getEmail());
        order.setServiceProviderName(provider.getName());
        order.setServiceProviderContact(provider.getContact());
        order.setDate(date);
        order.setTime(time);
        order.setServiceTitle(payload.get("serviceTitle"));
        order.setServiceDescription(payload.get("serviceDescription"));
        order.setStatus("pending");

        OrderService saved = orderServiceRepository.save(order);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("message", "Service booked successfully!", "order", saved));
    }

    @GetMapping
    public ResponseEntity<?> getAllOrders(HttpSession session) {
        String role = (String) session.getAttribute(AuthController.SESSION_ROLE);
        if (role == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Please login to view orders."));
        }
        return ResponseEntity.ok(orderServiceRepository.findAll());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable("id") int orderId,
                                          @RequestBody Map<String, Object> payload,
                                          HttpSession session) {
        String role = (String) session.getAttribute(AuthController.SESSION_ROLE);
        if (!"provider".equals(role) && !"admin".equals(role)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Provider or administrator login required."));
        }

        String newStatus = payload.get("status") != null ? String.valueOf(payload.get("status")) : null;
        if (newStatus == null || newStatus.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Status is required."));
        }
        String normalized = newStatus.trim().toLowerCase();
        if (!VALID_STATUSES.contains(normalized)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Status must be pending, approved, disapproved, or completed."));
        }

        OrderService order = orderServiceRepository.findById(orderId).orElse(null);
        if (order == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Order not found."));
        }

        order.setStatus(normalized);

        if ("completed".equals(normalized)) {
            order.setCompletedAt(LocalDateTime.now().format(TS_FORMAT));
            if (payload.containsKey("serviceCharge") && payload.get("serviceCharge") != null) {
                String rawCharge = String.valueOf(payload.get("serviceCharge")).trim();
                if (!rawCharge.isEmpty()) {
                    try {
                        double charge = Double.parseDouble(rawCharge);
                        if (charge < 0) {
                            return ResponseEntity.badRequest()
                                    .body(Map.of("error", "Service charge cannot be negative."));
                        }
                        order.setServiceCharge(charge);
                    } catch (NumberFormatException e) {
                        return ResponseEntity.badRequest()
                                .body(Map.of("error", "Invalid service charge amount."));
                    }
                }
            }
            if (payload.containsKey("invoiceNotes") && payload.get("invoiceNotes") != null) {
                String notes = String.valueOf(payload.get("invoiceNotes")).trim();
                if (notes.length() > 1000) {
                    notes = notes.substring(0, 1000);
                }
                order.setInvoiceNotes(notes);
            }
            if (order.getPaymentStatus() == null || order.getPaymentStatus().isBlank()) {
                order.setPaymentStatus("unpaid");
            }
            if (order.getInvoiceItemsJson() == null || order.getInvoiceItemsJson().isBlank()) {
                double initialCharge = order.getServiceCharge() != null ? order.getServiceCharge() : 0.0;
                Map<String, Object> firstItem = new LinkedHashMap<>();
                firstItem.put("description", order.getServiceTitle() != null && !order.getServiceTitle().isBlank()
                        ? order.getServiceTitle() : "Home Service");
                firstItem.put("quantity", 1.0);
                firstItem.put("unitPrice", initialCharge);
                firstItem.put("amount", initialCharge);
                order.setInvoiceItemsJson(invoiceDataService.toJson(List.of(firstItem)));
            }
        }

        OrderService updated = orderServiceRepository.save(order);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/{id}/issue-photo")
    public ResponseEntity<?> uploadIssuePhoto(@PathVariable("id") int orderId,
                                              @RequestParam("file") MultipartFile file,
                                              HttpSession session) {
        String role = (String) session.getAttribute(AuthController.SESSION_ROLE);
        String userContact = (String) session.getAttribute(AuthController.SESSION_USER_CONTACT);
        if (!"user".equals(role) && !"admin".equals(role)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Customer login required to upload an issue photo."));
        }

        OrderService order = orderServiceRepository.findById(orderId).orElse(null);
        if (order == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Order not found."));
        }
        if ("user".equals(role) && (userContact == null || !userContact.equals(order.getUserContact()))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "You can only upload photos for your own bookings."));
        }

        try {
            String url = fileStorageService.storeImage(file, "issue-" + orderId);
            order.setIssueImageUrl(url);
            return ResponseEntity.ok(orderServiceRepository.save(order));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/{id}/completion-photo")
    public ResponseEntity<?> uploadCompletionPhoto(@PathVariable("id") int orderId,
                                                   @RequestParam("file") MultipartFile file,
                                                   HttpSession session) {
        String role = (String) session.getAttribute(AuthController.SESSION_ROLE);
        if (!"provider".equals(role) && !"admin".equals(role)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Provider or administrator login required."));
        }

        OrderService order = orderServiceRepository.findById(orderId).orElse(null);
        if (order == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Order not found."));
        }

        try {
            String url = fileStorageService.storeImage(file, "done-" + orderId);
            order.setCompletionImageUrl(url);
            return ResponseEntity.ok(orderServiceRepository.save(order));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{id}/invoice-data")
    public ResponseEntity<?> getInvoiceData(@PathVariable("id") int orderId, HttpSession session) {
        ResponseEntity<?> accessError = checkInvoiceViewAccess(orderId, session);
        if (accessError != null) {
            return accessError;
        }
        OrderService order = orderServiceRepository.findById(orderId).orElseThrow();
        User user = order.getUserContact() != null
                ? userRepository.findById(order.getUserContact()).orElse(null)
                : null;
        Provider provider = order.getServiceProviderContact() != null
                ? providerRepository.findById(order.getServiceProviderContact()).orElse(null)
                : null;
        return ResponseEntity.ok(invoiceDataService.buildInvoiceMap(order, user, provider));
    }

    @SuppressWarnings("unchecked")
    @PutMapping("/{id}/invoice")
    public ResponseEntity<?> updateInvoice(@PathVariable("id") int orderId,
                                           @RequestBody Map<String, Object> payload,
                                           HttpSession session) {
        String role = (String) session.getAttribute(AuthController.SESSION_ROLE);
        if (!"provider".equals(role) && !"admin".equals(role)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Provider or administrator login required to edit invoices."));
        }

        OrderService order = orderServiceRepository.findById(orderId).orElse(null);
        if (order == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Order not found."));
        }
        if ("provider".equals(role)) {
            String provContact = (String) session.getAttribute(AuthController.SESSION_PROVIDER_CONTACT);
            String provName = (String) session.getAttribute(AuthController.SESSION_PROVIDER_NAME);
            boolean assigned = (provContact != null && provContact.equals(order.getServiceProviderContact()))
                    || (provName != null && provName.equalsIgnoreCase(order.getServiceProviderName()));
            if (!assigned) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "You can only edit invoices for your assigned orders."));
            }
        }
        if (!"completed".equalsIgnoreCase(order.getStatus())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Mark the task as completed before editing its invoice."));
        }

        try {
            Object rawItemsObj = payload.get("items");
            if (!(rawItemsObj instanceof List<?>)) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Invoice items list is required."));
            }
            List<?> rawList = (List<?>) rawItemsObj;
            List<Map<String, Object>> normalized = invoiceDataService.normalizeItems(
                    (List<Map<String, Object>>) rawList
            );
            if (normalized.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Add at least one line item with a description."));
            }

            double subtotal = invoiceDataService.round2(normalized.stream()
                    .mapToDouble(i -> ((Number) i.get("amount")).doubleValue())
                    .sum());
            double discount = invoiceDataService.parseNonNegative(payload.get("discount"), 0.0, "Discount");
            if (discount > subtotal) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Discount cannot exceed the subtotal."));
            }
            double taxPercent = invoiceDataService.parseNonNegative(payload.get("taxPercent"), 0.0, "Tax percentage");
            if (taxPercent > 100.0) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Tax percentage cannot exceed 100%."));
            }

            double taxable = invoiceDataService.round2(subtotal - discount);
            double taxAmount = invoiceDataService.round2(taxable * (taxPercent / 100.0));
            double total = invoiceDataService.round2(taxable + taxAmount);

            String businessName = payload.get("businessName") != null
                    ? String.valueOf(payload.get("businessName")).trim() : "";
            if (businessName.length() > 150) businessName = businessName.substring(0, 150);

            String paymentStatus = payload.get("paymentStatus") != null
                    ? String.valueOf(payload.get("paymentStatus")).trim().toLowerCase() : "unpaid";
            if (!"paid".equals(paymentStatus) && !"unpaid".equals(paymentStatus)) {
                paymentStatus = "unpaid";
            }

            String notes = payload.get("invoiceNotes") != null
                    ? String.valueOf(payload.get("invoiceNotes")).trim() : "";
            if (notes.length() > 1000) notes = notes.substring(0, 1000);

            order.setInvoiceItemsJson(invoiceDataService.toJson(normalized));
            order.setInvoiceDiscount(invoiceDataService.round2(discount));
            order.setInvoiceTaxPercent(invoiceDataService.round2(taxPercent));
            order.setServiceCharge(total);
            order.setInvoiceBusinessName(businessName);
            order.setPaymentStatus(paymentStatus);
            order.setInvoiceNotes(notes);
            order.setInvoiceUpdatedAt(LocalDateTime.now().format(TS_FORMAT));

            OrderService saved = orderServiceRepository.save(order);
            User user = saved.getUserContact() != null
                    ? userRepository.findById(saved.getUserContact()).orElse(null)
                    : null;
            Provider provider = saved.getServiceProviderContact() != null
                    ? providerRepository.findById(saved.getServiceProviderContact()).orElse(null)
                    : null;

            return ResponseEntity.ok(Map.of(
                    "message", "Invoice updated successfully!",
                    "invoice", invoiceDataService.buildInvoiceMap(saved, user, provider),
                    "order", saved
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{id}/invoice")
    public ResponseEntity<?> downloadInvoice(@PathVariable("id") int orderId, HttpSession session) {
        ResponseEntity<?> accessError = checkInvoiceViewAccess(orderId, session);
        if (accessError != null) {
            return accessError;
        }

        OrderService order = orderServiceRepository.findById(orderId).orElseThrow();
        User user = order.getUserContact() != null
                ? userRepository.findById(order.getUserContact()).orElse(null)
                : null;
        Provider provider = order.getServiceProviderContact() != null
                ? providerRepository.findById(order.getServiceProviderContact()).orElse(null)
                : null;

        byte[] pdf = invoicePdfService.generateInvoice(order, user, provider);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"QuickFixHub-Invoice-" + order.getId() + ".pdf\"")
                .body(pdf);
    }

    private ResponseEntity<?> checkInvoiceViewAccess(int orderId, HttpSession session) {
        String role = (String) session.getAttribute(AuthController.SESSION_ROLE);
        if (role == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Please login to access invoices."));
        }

        OrderService order = orderServiceRepository.findById(orderId).orElse(null);
        if (order == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Order not found."));
        }

        if ("user".equals(role)) {
            String userContact = (String) session.getAttribute(AuthController.SESSION_USER_CONTACT);
            String userName = (String) session.getAttribute(AuthController.SESSION_USER_NAME);
            boolean owns = (userContact != null && userContact.equals(order.getUserContact()))
                    || (userName != null && userName.equalsIgnoreCase(order.getUserName()));
            if (!owns) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "You can only view invoices for your own orders."));
            }
        } else if ("provider".equals(role)) {
            String provContact = (String) session.getAttribute(AuthController.SESSION_PROVIDER_CONTACT);
            String provName = (String) session.getAttribute(AuthController.SESSION_PROVIDER_NAME);
            boolean assigned = (provContact != null && provContact.equals(order.getServiceProviderContact()))
                    || (provName != null && provName.equalsIgnoreCase(order.getServiceProviderName()));
            if (!assigned) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "You can only view invoices for your assigned orders."));
            }
        }

        if (!"completed".equalsIgnoreCase(order.getStatus())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Invoices are available once a task is marked completed."));
        }
        return null;
    }

    private String validateWorkingHours(Provider provider, String requestedTime) {
        String openStr = normalizeTime(provider.getOpenTime());
        String closeStr = normalizeTime(provider.getCloseTime());
        if (openStr.isEmpty() || closeStr.isEmpty()) {
            return null;
        }
        try {
            LocalTime req = LocalTime.parse(requestedTime);
            LocalTime open = LocalTime.parse(openStr);
            LocalTime close = LocalTime.parse(closeStr);

            boolean valid;
            if (!close.isBefore(open)) {
                valid = !req.isBefore(open) && !req.isAfter(close);
            } else {
                // Overnight shift (e.g., 20:00 to 06:00)
                valid = !req.isBefore(open) || !req.isAfter(close);
            }

            if (!valid) {
                return "Selected time (" + requestedTime + ") is outside " + provider.getName()
                        + "'s working hours (" + openStr + " – " + closeStr + ").";
            }
            return null;
        } catch (Exception e) {
            return null;
        }
    }

    private String normalizeTime(String raw) {
        if (raw == null) return "";
        String t = raw.trim();
        if (t.length() >= 5 && t.charAt(2) == ':') {
            return t.substring(0, 5);
        }
        return t;
    }

    private String trim(String raw) {
        return raw != null ? raw.trim() : "";
    }

    private String safeLower(String raw) {
        return raw != null ? raw.toLowerCase() : "";
    }
}
