package com.MybookVault.repository.booksRepository;

import com.MybookVault.entity.books.Stories;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface StoriesRepository extends JpaRepository<Stories, Long> {

    List<Stories> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author);

    int countByIsRemovedFalse();

    @Query("SELECT COALESCE(AVG(r.rating), 0) FROM Stories r WHERE r.isRemoved = false")
    double getAverageRating();

}