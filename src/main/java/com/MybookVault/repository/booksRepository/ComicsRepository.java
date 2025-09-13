package com.MybookVault.repository.booksRepository;

import com.MybookVault.entity.books.Comics;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ComicsRepository extends JpaRepository<Comics, Long> {

    List<Comics> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author);

    int countByIsRemovedFalse();

    @Query("SELECT COALESCE(AVG(r.rating), 0) FROM Comics r WHERE r.isRemoved = false")
    double getAverageRating();
}