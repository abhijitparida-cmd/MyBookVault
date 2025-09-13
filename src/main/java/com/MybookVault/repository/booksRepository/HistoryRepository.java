package com.MybookVault.repository.booksRepository;

import com.MybookVault.entity.books.History;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface HistoryRepository extends JpaRepository<History, Long> {

  List<History> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author);

  int countByIsRemovedFalse();

  @Query("SELECT COALESCE(AVG(r.rating), 0) FROM History r WHERE r.isRemoved = false")
  double getAverageRating();
}