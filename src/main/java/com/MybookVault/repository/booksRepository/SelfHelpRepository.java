package com.MybookVault.repository.booksRepository;

import com.MybookVault.entity.books.SelfHelp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface SelfHelpRepository extends JpaRepository<SelfHelp, Long> {

  List<SelfHelp> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author);

  int countByIsRemovedFalse();

  @Query("SELECT COALESCE(AVG(r.rating), 0) FROM SelfHelp r WHERE r.isRemoved = false")
  double getAverageRating();
}