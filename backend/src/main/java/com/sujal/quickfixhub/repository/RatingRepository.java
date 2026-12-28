package com.sujal.quickfixhub.repository;

import com.sujal.quickfixhub.model.Rating;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RatingRepository extends JpaRepository<Rating, Integer> {
    Optional<Rating> findByOrderId(int orderId);
    List<Rating> findByProviderContactOrderByIdDesc(String providerContact);
    List<Rating> findByUserContact(String userContact);
}
