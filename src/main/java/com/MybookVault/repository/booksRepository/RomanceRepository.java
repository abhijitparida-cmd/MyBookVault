package com.MybookVault.repository.booksRepository;

import com.MybookVault.entity.books.Romance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface RomanceRepository extends JpaRepository<Romance, Long> {

  List<Romance> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author);

  int countByIsRemovedFalse();

  @Query("SELECT COALESCE(AVG(r.rating), 0) FROM Romance r WHERE r.isRemoved = false")
  double getAverageRating();
}