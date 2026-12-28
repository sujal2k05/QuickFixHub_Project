package com.sujal.quickfixhub.repository;

import com.sujal.quickfixhub.model.OrderService;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderServiceRepository extends JpaRepository<OrderService, Integer> {
    List<OrderService> findByServiceProviderContactAndDate(String serviceProviderContact, String date);
}
