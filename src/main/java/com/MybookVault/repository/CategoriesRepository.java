package com.MybookVault.repository;

import com.MybookVault.entity.Categories;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface CategoriesRepository extends JpaRepository<Categories, Long> {

    @Query("SELECT SUM(b.count) FROM Categories b WHERE b.isDeleted = false")
    Long sumAllActiveBooks();

    Optional<Categories> findByCategoryName(String categoryName);
}