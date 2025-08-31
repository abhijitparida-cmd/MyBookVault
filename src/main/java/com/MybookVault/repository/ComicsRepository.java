package com.MybookVault.repository;

import com.MybookVault.entity.books.Comics;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ComicsRepository extends JpaRepository<Comics, Long> {

    List<Comics> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author);
}