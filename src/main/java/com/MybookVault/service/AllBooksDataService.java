package com.MybookVault.service;

import com.MybookVault.payload.AllBooksDataDto;
import com.MybookVault.repository.AllBooksDataRepository;
import com.MybookVault.entity.AllBooksData;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class AllBooksDataService {

    private final AllBooksDataRepository repository;

    public AllBooksDataService(AllBooksDataRepository repository) {
        this.repository = repository;
    }

    public List<AllBooksDataDto> getAllCategoriesWithCounts() {
        List<AllBooksDataDto> result = new ArrayList<>();

        // Fetch all categories from DB
        List<AllBooksData> allData = repository.findAll();

        for (AllBooksData data : allData) {
            // Count only if not deleted
            int count = (data.getIsDeleted() != null && data.getIsDeleted()) ? 0
                    : (data.getCount() != null ? data.getCount() : 0);

            result.add(AllBooksDataDto.builder()
                    .categoryName(data.getCategoryName()) // This is exactly what frontend wants
                    .count(count)
                    .build());
        }

        return result;
    }
}
