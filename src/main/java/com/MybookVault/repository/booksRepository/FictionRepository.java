package com.MybookVault.repository.booksRepository;

import com.MybookVault.entity.books.Fiction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface FictionRepository extends JpaRepository<Fiction, Long> {

    List<Fiction> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author);

    int countByIsRemovedFalse();

    @Query("SELECT COALESCE(AVG(r.rating), 0) FROM Fiction r WHERE r.isRemoved = false")
    double getAverageRating();
}
