package com.MybookVault.repository;

import com.MybookVault.entity.Favorite;
import com.MybookVault.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {

    // Get all favorites for a user in a category
    List<Favorite> findByUserAndCategoryAndIsFavoriteTrue(User user, String category);

    List<Favorite> findByUserAndIsFavoriteTrue(User user);

    // If you need to check a specific book favorite
    Optional<Favorite> findByUserAndBookIdAndCategory(User user, Long bookId, String categoryName);
}
