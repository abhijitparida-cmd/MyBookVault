package com.MybookVault.repository.booksRepository;

import com.MybookVault.entity.books.Fantasy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface FantasyRepository extends JpaRepository<Fantasy, Long> {

    List<Fantasy> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author);

    int countByIsRemovedFalse();

    @Query("SELECT COALESCE(AVG(r.rating), 0) FROM Fantasy r WHERE r.isRemoved = false")
    double getAverageRating();
}