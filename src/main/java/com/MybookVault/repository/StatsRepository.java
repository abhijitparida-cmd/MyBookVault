package com.MybookVault.repository;

import com.MybookVault.entity.Stats;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StatsRepository extends JpaRepository<Stats, Long> {

    Optional<Stats> findById (int value);
}