package com.MybookVault.service;

import com.MybookVault.entity.Stats;
import com.MybookVault.repository.StatsRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class StatsService {

    private final StatsRepository statsRepository;

    public StatsService(StatsRepository statsRepository) {
        this.statsRepository = statsRepository;
    }

    public Stats getStatsAllData() {
        return statsRepository.findById(1).get();
    }
}
