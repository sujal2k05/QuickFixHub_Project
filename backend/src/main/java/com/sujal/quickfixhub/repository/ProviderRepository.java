package com.sujal.quickfixhub.repository;

import com.sujal.quickfixhub.model.Provider;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProviderRepository extends JpaRepository<Provider, String> {
    List<Provider> findByCategoryAndPincodeAndStatusIgnoreCase(String category, String pincode, String status);
}
