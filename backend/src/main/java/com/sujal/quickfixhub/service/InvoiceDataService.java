package com.sujal.quickfixhub.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sujal.quickfixhub.model.OrderService;
import com.sujal.quickfixhub.model.Provider;
import com.sujal.quickfixhub.model.User;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class InvoiceDataService {

    private final ObjectMapper objectMapper = new ObjectMapper();

    public List<Map<String, Object>> resolveItems(OrderService order) {
        if (order.getInvoiceItemsJson() != null && !order.getInvoiceItemsJson().isBlank()) {
            try {
                List<Map<String, Object>> parsed = objectMapper.readValue(
                        order.getInvoiceItemsJson(),
                        new TypeReference<List<Map<String, Object>>>() {}
                );
                if (!parsed.isEmpty()) {
                    return normalizeItems(parsed);
                }
            } catch (Exception ignored) {
                // fallback to default single item
            }
        }

        double charge = order.getServiceCharge() != null ? order.getServiceCharge() : 0.0;
        String desc = order.getServiceTitle() != null && !order.getServiceTitle().isBlank()
                ? order.getServiceTitle()
                : "Home Service";
        Map<String, Object> fallback = new LinkedHashMap<>();
        fallback.put("description", desc);
        fallback.put("quantity", 1.0);
        fallback.put("unitPrice", round2(charge));
        fallback.put("amount", round2(charge));
        return List.of(fallback);
    }

    public List<Map<String, Object>> normalizeItems(List<Map<String, Object>> rawItems) {
        List<Map<String, Object>> clean = new ArrayList<>();
        for (Map<String, Object> item : rawItems) {
            String description = item.get("description") != null
                    ? String.valueOf(item.get("description")).trim()
                    : "";
            if (description.isEmpty()) {
                continue;
            }
            double qty = parseNonNegative(item.get("quantity"), 1.0, "Quantity");
            if (qty <= 0) {
                qty = 1.0;
            }
            double unitPrice = parseNonNegative(item.get("unitPrice"), 0.0, "Unit price");
            double amount = round2(qty * unitPrice);

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("description", description.length() > 200 ? description.substring(0, 200) : description);
            row.put("quantity", round2(qty));
            row.put("unitPrice", round2(unitPrice));
            row.put("amount", amount);
            clean.add(row);
        }
        return clean;
    }

    public String toJson(List<Map<String, Object>> items) {
        try {
            return objectMapper.writeValueAsString(items);
        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize invoice items.", e);
        }
    }

    public Map<String, Object> buildInvoiceMap(OrderService order, User user, Provider provider) {
        List<Map<String, Object>> items = resolveItems(order);
        double subtotal = round2(items.stream()
                .mapToDouble(i -> ((Number) i.get("amount")).doubleValue())
                .sum());
        double discount = round2(order.getInvoiceDiscount() != null ? order.getInvoiceDiscount() : 0.0);
        if (discount > subtotal) {
            discount = subtotal;
        }
        double taxable = round2(subtotal - discount);
        double taxPercent = round2(order.getInvoiceTaxPercent() != null ? order.getInvoiceTaxPercent() : 0.0);
        double taxAmount = round2(taxable * (taxPercent / 100.0));
        double total = round2(taxable + taxAmount);

        String businessName = order.getInvoiceBusinessName() != null && !order.getInvoiceBusinessName().isBlank()
                ? order.getInvoiceBusinessName()
                : (order.getServiceProviderName() != null ? order.getServiceProviderName() : "Service Partner");

        String paymentStatus = order.getPaymentStatus() != null && !order.getPaymentStatus().isBlank()
                ? order.getPaymentStatus()
                : "unpaid";

        Map<String, Object> customer = new LinkedHashMap<>();
        customer.put("name", order.getUserName());
        customer.put("contact", order.getUserContact());
        customer.put("email", order.getEmail());
        if (user != null) {
            customer.put("address", joinNonBlank(user.getAddress(), user.getArea(), user.getCity(), user.getPincode()));
        } else {
            customer.put("address", "");
        }

        Map<String, Object> prov = new LinkedHashMap<>();
        prov.put("name", order.getServiceProviderName());
        prov.put("businessName", businessName);
        prov.put("contact", order.getServiceProviderContact());
        if (provider != null) {
            prov.put("category", provider.getCategory());
            prov.put("serviceType", provider.getServiceType());
            prov.put("location", joinNonBlank(provider.getArea(), provider.getCity(), provider.getPincode()));
        } else {
            prov.put("category", "");
            prov.put("serviceType", "");
            prov.put("location", "");
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("invoiceNumber", String.format("INV-%05d", order.getId()));
        result.put("orderId", order.getId());
        result.put("serviceTitle", order.getServiceTitle());
        result.put("serviceDescription", order.getServiceDescription());
        result.put("date", order.getDate());
        result.put("time", order.getTime());
        result.put("status", order.getStatus());
        result.put("issuedAt", order.getCompletedAt());
        result.put("updatedAt", order.getInvoiceUpdatedAt());
        result.put("businessName", businessName);
        result.put("paymentStatus", paymentStatus);
        result.put("items", items);
        result.put("subtotal", subtotal);
        result.put("discount", discount);
        result.put("taxPercent", taxPercent);
        result.put("taxAmount", taxAmount);
        result.put("total", total);
        result.put("invoiceNotes", order.getInvoiceNotes() != null ? order.getInvoiceNotes() : "");
        result.put("issueImageUrl", order.getIssueImageUrl());
        result.put("completionImageUrl", order.getCompletionImageUrl());
        result.put("customer", customer);
        result.put("provider", prov);
        return result;
    }

    public double parseNonNegative(Object raw, double defaultValue, String fieldLabel) {
        if (raw == null || String.valueOf(raw).trim().isEmpty()) {
            return defaultValue;
        }
        try {
            double val = Double.parseDouble(String.valueOf(raw).trim());
            if (Double.isNaN(val) || Double.isInfinite(val) || val < 0) {
                throw new IllegalArgumentException(fieldLabel + " cannot be negative.");
            }
            return val;
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("Invalid " + fieldLabel.toLowerCase() + " value.");
        }
    }

    public double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    private String joinNonBlank(String... parts) {
        StringBuilder sb = new StringBuilder();
        for (String part : parts) {
            if (part != null && !part.isBlank()) {
                if (sb.length() > 0) sb.append(", ");
                sb.append(part.trim());
            }
        }
        return sb.toString();
    }
}
