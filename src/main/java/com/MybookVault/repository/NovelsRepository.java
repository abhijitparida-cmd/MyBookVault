package com.MybookVault.repository;

import com.MybookVault.entity.books.Novels;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NovelsRepository extends JpaRepository<Novels, Long> {

    List<Novels> findByTitleOrAuthor(String title, String author);
}