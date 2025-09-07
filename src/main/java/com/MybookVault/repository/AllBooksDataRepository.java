package com.MybookVault.repository;

import com.MybookVault.entity.AllBooksData;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AllBooksDataRepository extends JpaRepository<AllBooksData, Long> {
}