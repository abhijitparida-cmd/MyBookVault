package com.MybookVault.repository.booksRepository;

import com.MybookVault.entity.books.Poetry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface PoetryRepository extends JpaRepository<Poetry, Long> {

    List<Poetry> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author);

    int countByIsRemovedFalse();

    @Query("SELECT COALESCE(AVG(r.rating), 0) FROM Poetry r WHERE r.isRemoved = false")
    double getAverageRating();
}