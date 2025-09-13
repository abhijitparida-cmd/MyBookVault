package com.MybookVault.service;

import com.MybookVault.compressor.ImageCompressor;
import com.MybookVault.entity.Categories;
import com.MybookVault.payload.CategoriesDto;
import com.MybookVault.repository.CategoriesRepository;
import com.MybookVault.repository.booksRepository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;

@Service
public class CategoriesService {

    private final CategoriesRepository categoriesRepository;

    private final FictionRepository fictionRepository;
    private final MysteryRepository mysteryRepository;
    private final RomanceRepository romanceRepository;
    private final BiographyRepository biographyRepository;
    private final FantasyRepository fantasyRepository;
    private final HistoryRepository historyRepository;
    private final ComicsRepository comicsRepository;
    private final NovelsRepository novelsRepository;
    private final PoetryRepository poetryRepository;
    private final ScienceFictionRepository scienceFictionRepository;
    private final SelfHelpRepository selfHelpRepository;
    private final StoriesRepository storiesRepository;

    public CategoriesService(CategoriesRepository categoriesRepository,
                             FictionRepository fictionRepository,
                             MysteryRepository mysteryRepository,
                             RomanceRepository romanceRepository,
                             BiographyRepository biographyRepository,
                             FantasyRepository fantasyRepository,
                             HistoryRepository historyRepository,
                             ComicsRepository comicsRepository,
                             NovelsRepository novelsRepository,
                             PoetryRepository poetryRepository,
                             ScienceFictionRepository scienceFictionRepository,
                             SelfHelpRepository selfHelpRepository,
                             StoriesRepository storiesRepository) {
        this.categoriesRepository = categoriesRepository;
        this.fictionRepository = fictionRepository;
        this.mysteryRepository = mysteryRepository;
        this.romanceRepository = romanceRepository;
        this.biographyRepository = biographyRepository;
        this.fantasyRepository = fantasyRepository;
        this.historyRepository = historyRepository;
        this.comicsRepository = comicsRepository;
        this.novelsRepository = novelsRepository;
        this.poetryRepository = poetryRepository;
        this.scienceFictionRepository = scienceFictionRepository;
        this.selfHelpRepository = selfHelpRepository;
        this.storiesRepository = storiesRepository;
    }

    // ====================== AUTO UPDATES BOOKS COUNT BY CATEGORY ========================

    @Transactional
    public void refreshCategoryCountsAndRatings() {
        updateCategory("Fiction",
                fictionRepository.countByIsRemovedFalse(),
                fictionRepository.getAverageRating());

        updateCategory("Mystery",
                mysteryRepository.countByIsRemovedFalse(),
                mysteryRepository.getAverageRating());

        updateCategory("Romance",
                romanceRepository.countByIsRemovedFalse(),
                romanceRepository.getAverageRating());

        updateCategory("Biography",
                biographyRepository.countByIsRemovedFalse(),
                biographyRepository.getAverageRating());

        updateCategory("Fantasy",
                fantasyRepository.countByIsRemovedFalse(),
                fantasyRepository.getAverageRating());

        updateCategory("History",
                historyRepository.countByIsRemovedFalse(),
                historyRepository.getAverageRating());

        updateCategory("Comics",
                comicsRepository.countByIsRemovedFalse(),
                comicsRepository.getAverageRating());

        updateCategory("Novels",
                novelsRepository.countByIsRemovedFalse(),
                novelsRepository.getAverageRating());

        updateCategory("Poetry",
                poetryRepository.countByIsRemovedFalse(),
                poetryRepository.getAverageRating());

        updateCategory("Science Fiction",
                scienceFictionRepository.countByIsRemovedFalse(),
                scienceFictionRepository.getAverageRating());

        updateCategory("Self Help",
                selfHelpRepository.countByIsRemovedFalse(),
                selfHelpRepository.getAverageRating());

        updateCategory("Stories",
                storiesRepository.countByIsRemovedFalse(),
                storiesRepository.getAverageRating());
    }

    private void updateCategory(String categoryName, int count, double avgRating) {
        Categories category = categoriesRepository
                .findByCategoryName(categoryName)
                .orElseThrow(() -> new RuntimeException("Category not found: " + categoryName));
        category.setCount(count);
        category.setAverageRating(avgRating);
        categoriesRepository.save(category);
    }

    // ============================== GET CATEGORY FOLDERS ================================

    public List<CategoriesDto> getAllCategoriesWithCounts() {
        List<CategoriesDto> result = new ArrayList<>();

        // Fetch all categories from DB
        List<Categories> allData = categoriesRepository.findAll();

        for (Categories data : allData) {
            // Count only if not deleted
            int count = (data.getIsDeleted() != null && data.getIsDeleted()) ? 0
                    : (data.getCount() != null ? data.getCount() : 0);

            result.add(CategoriesDto.builder()
                    .categoryName(data.getCategoryName())
                    .count(count)
                    .description(data.getDescription())
                    .base64Image(Base64.getEncoder().encodeToString(data.getImage()))
                    .build());
        }
        return result;
    }

    // ============================== ADD CATEGORY FOLDERS ================================

    public CategoriesDto addNewCategory(String categoryName,
                                        String description,
                                        MultipartFile imageFile) throws IOException {

        byte[] compressedImage = ImageCompressor.compressImage(imageFile, 0.7f);

        Categories category = new Categories();
        category.setCategoryName(categoryName);
        category.setDescription(description);
        category.setCount(0);
        category.setAverageRating(0.0);
        category.setImage(compressedImage);
        category.setIsDeleted(false);

        Categories savedCategory = categoriesRepository.save(category);

        return CategoriesDto.builder()
                .categoryName(savedCategory.getCategoryName())
                .description(savedCategory.getDescription())
                .count(savedCategory.getCount())
                .base64Image(Base64.getEncoder().encodeToString(savedCategory.getImage()))
                .build();
    }

    // ========================= UPDATE IMAGE OF CATEGORY FOLDERS =========================

    public CategoriesDto updateCategoryImage(String categoryName, MultipartFile imageFile) throws IOException {
        Categories category = categoriesRepository.findByCategoryName(categoryName)
                .orElseThrow(() -> new RuntimeException("Category not found: " + categoryName));

        // Validate file type
        String contentType = imageFile.getContentType();
        if (contentType == null ||
                (!contentType.toLowerCase().contains("jpeg") && !contentType.toLowerCase().contains("jpg") && !contentType.toLowerCase().contains("pjpeg"))) {
            throw new IOException("Only JPEG images (.jpg or .jpeg) are allowed. Detected: " + contentType);
        }

        // Compress and save image
        byte[] compressedImage = ImageCompressor.compressImage(imageFile, 0.7f);
        category.setImage(compressedImage);
        Categories savedCategory = categoriesRepository.save(category);

        return CategoriesDto.builder()
                .categoryName(savedCategory.getCategoryName())
                .description(savedCategory.getDescription())
                .count(savedCategory.getCount())
                .base64Image(Base64.getEncoder().encodeToString(savedCategory.getImage()))
                .build();
    }
}
