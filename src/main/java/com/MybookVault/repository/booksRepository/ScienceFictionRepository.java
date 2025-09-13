package com.MybookVault.repository.booksRepository;

import com.MybookVault.entity.books.ScienceFiction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ScienceFictionRepository extends JpaRepository<ScienceFiction, Long> {

  List<ScienceFiction> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author);

  int countByIsRemovedFalse();

  @Query("SELECT COALESCE(AVG(r.rating), 0) FROM ScienceFiction r WHERE r.isRemoved = false")
  double getAverageRating();
}