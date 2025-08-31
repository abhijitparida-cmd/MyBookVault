package com.MybookVault.repository;

import com.MybookVault.entity.books.Fiction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FictionRepository extends JpaRepository<Fiction, Long> {

    List<Fiction> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author);
}
