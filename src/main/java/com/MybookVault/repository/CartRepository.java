package com.MybookVault.repository;

import com.MybookVault.entity.Cart;
import com.MybookVault.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CartRepository extends JpaRepository<Cart, Long> {

    Optional<Cart> findByBookIdAndUserAndCategoryName(Long bookId, User user, String categoryName);

    List<Cart> findByUser(User user);
}