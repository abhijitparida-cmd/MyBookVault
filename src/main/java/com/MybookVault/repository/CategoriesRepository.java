package com.MybookVault.repository;

import com.MybookVault.entity.Categories;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface CategoriesRepository extends JpaRepository<Categories, Long> {

    @Query("SELECT SUM(b.count) FROM Categories b WHERE b.isDeleted = false")
    Long sumAllActiveBooks();

    // Sum of (averageRating * count) over active categories
    @Query("SELECT SUM(c.averageRating * c.count) FROM Categories c WHERE c.isDeleted = false")
    Double sumWeightedRatings();

    // If you ever need simple average of category averages (unweighted)
    @Query("SELECT AVG(c.averageRating) FROM Categories c WHERE c.isDeleted = false")
    Double findAverageOfAllActiveCategories();

    Optional<Categories> findByCategoryName(String categoryName);
}
