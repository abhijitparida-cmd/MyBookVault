package com.MybookVault.repository.booksRepository;

import com.MybookVault.entity.books.Novels;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface NovelsRepository extends JpaRepository<Novels, Long> {

    List<Novels> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author);

    int countByIsRemovedFalse();

    @Query("SELECT COALESCE(AVG(r.rating), 0) FROM Novels r WHERE r.isRemoved = false")
    double getAverageRating();
}