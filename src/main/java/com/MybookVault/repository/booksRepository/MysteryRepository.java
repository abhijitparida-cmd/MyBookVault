package com.MybookVault.repository.booksRepository;

import com.MybookVault.entity.books.Mystery;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface MysteryRepository extends JpaRepository<Mystery, Long> {

  List<Mystery> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author);

  int countByIsRemovedFalse();

  @Query("SELECT COALESCE(AVG(r.rating), 0) FROM Mystery r WHERE r.isRemoved = false")
  double getAverageRating();
}