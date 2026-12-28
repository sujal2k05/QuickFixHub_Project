package com.sujal.quickfixhub.repository;

import com.sujal.quickfixhub.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, String> {
}
