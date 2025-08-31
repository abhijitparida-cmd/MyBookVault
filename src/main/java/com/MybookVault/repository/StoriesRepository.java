package com.MybookVault.repository;

import com.MybookVault.entity.books.Stories;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StoriesRepository extends JpaRepository<Stories, Long> {

    List<Stories> findByTitleOrAuthor(String title, String author);
}