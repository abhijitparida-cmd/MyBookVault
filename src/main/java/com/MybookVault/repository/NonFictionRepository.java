package com.MybookVault.repository;

import com.MybookVault.entity.books.NonFiction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NonFictionRepository extends JpaRepository<NonFiction, Long> {

    List<NonFiction> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author);
}