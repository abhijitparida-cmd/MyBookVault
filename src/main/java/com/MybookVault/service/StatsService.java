package com.MybookVault.service;

import com.MybookVault.entity.Stats;
import com.MybookVault.payload.StatsDto;
import com.MybookVault.repository.CategoriesRepository;
import com.MybookVault.repository.StatsRepository;
import com.MybookVault.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class StatsService {

    private final StatsRepository statsRepository;
    private final UserRepository userRepository;
    private final CategoriesRepository categoriesRepository;
    private final CategoriesService categoriesService;

    public StatsService(StatsRepository statsRepository,
                        UserRepository userRepository,
                        CategoriesRepository categoriesRepository,
                        CategoriesService categoriesService) {
        this.statsRepository = statsRepository;
        this.userRepository = userRepository;
        this.categoriesRepository = categoriesRepository;
        this.categoriesService = categoriesService;
    }

    // =================================== GET STATS ======================================

    public StatsDto getStatsAllData() {
        updateStats();

        Stats stats = statsRepository.findById(1L).orElseThrow(
                () -> new RuntimeException("Stats record not found")
        );

        return StatsDto.builder()
                .activeReaders(stats.getActiveReaders())
                .booksAvailable(stats.getBooksAvailable())
                .averageRating(stats.getAverageRating())
                .build();
    }

    // ========================== UPDATE STATS BEFORE RETURN ==============================

    public void updateStats() {
        categoriesService.refreshCategoryCountsAndRatings();

        long activeReaders = userRepository.countByIsDeletedFalse();

        Long booksAvailableLong = categoriesRepository.sumAllActiveBooks();
        long booksAvailable = booksAvailableLong != null ? booksAvailableLong : 0L;

        Double weightedRatingSum = categoriesRepository.sumWeightedRatings();
        double weightedSum = weightedRatingSum != null ? weightedRatingSum : 0.0;

        double globalAvgRating = 0.0;
        if (booksAvailable > 0) {
            globalAvgRating = weightedSum / (double) booksAvailable;
        } else {
            // fallback - if you prefer simple category-average when no books
            Double simpleAvg = categoriesRepository.findAverageOfAllActiveCategories();
            globalAvgRating = simpleAvg != null ? simpleAvg : 0.0;
        }

        // ✅ Round to 1 decimal place (e.g., 3.4)
        globalAvgRating = Math.round(globalAvgRating * 10.0) / 10.0;

        Stats stats = statsRepository.findById(1L).orElse(new Stats());
        stats.setActiveReaders(activeReaders);
        stats.setBooksAvailable(booksAvailable);
        stats.setAverageRating(globalAvgRating);

        statsRepository.save(stats);
    }

}
