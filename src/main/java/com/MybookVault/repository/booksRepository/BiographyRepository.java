package com.MybookVault.repository.booksRepository;

import com.MybookVault.entity.books.Biography;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface BiographyRepository extends JpaRepository<Biography, Long> {

  List<Biography> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author);

  int countByIsRemovedFalse();

  @Query("SELECT COALESCE(AVG(r.rating), 0) FROM Biography r WHERE r.isRemoved = false")
  double getAverageRating();
}