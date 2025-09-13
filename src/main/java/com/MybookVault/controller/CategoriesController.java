package com.MybookVault.controller;

import com.MybookVault.entity.User;
import com.MybookVault.payload.CategoriesDto;
import com.MybookVault.service.CategoriesService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/category")
public class CategoriesController {

    private final CategoriesService categoriesService;

    public CategoriesController(CategoriesService categoriesService) {
        this.categoriesService = categoriesService;
    }

    // ============================== GET CATEGORY FOLDERS ================================

    @GetMapping("/count-by-categoryName")
    public ResponseEntity<?> getAllCategoriesWithCounts() {
        try {
            List<CategoriesDto> categories = categoriesService.getAllCategoriesWithCounts();
            return ResponseEntity.ok(categories);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to fetch categories with counts",
                            "details", e.getMessage()));
        }
    }

    // ============================== ADD CATEGORY FOLDERS ================================

    @PostMapping("/add-new-category")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addNewCategory(
            @RequestParam("categoryName") String categoryName,
            @RequestParam("description") String description,
            @RequestParam("image") MultipartFile imageFile
    ) {
        try {
            CategoriesDto savedCategory = categoriesService.addNewCategory(categoryName, description, imageFile);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedCategory);
        } catch (IOException e) {
            // Image compression or saving failed
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to compress or save image", "details", e.getMessage()));
        } catch (Exception e) {
            // General error
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Failed to add category", "details", e.getMessage()));
        }
    }

    // ========================= UPDATE IMAGE OF CATEGORY FOLDERS =========================

    @PutMapping(
            path = "/update-category-image/{categoryName}",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE
    )
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateCategoryImage(
            @PathVariable String categoryName,
            @RequestParam("image") MultipartFile imageFile
    ) {
        try {
            // Validate content type (accepts .jpg, .jpeg, pjpeg)
            String contentType = imageFile.getContentType();
            if (contentType == null || (!contentType.toLowerCase().contains("jpeg") &&
                            !contentType.toLowerCase().contains("jpg") && !contentType.toLowerCase().contains("pjpeg"))) {
                return ResponseEntity.status(HttpStatus.UNSUPPORTED_MEDIA_TYPE)
                        .body(Map.of("error", "Unsupported file type",
                                "details", "Only JPEG images (.jpg or .jpeg) are allowed"));
            }

            CategoriesDto updatedCategory = categoriesService.updateCategoryImage(categoryName, imageFile);
            return ResponseEntity.ok(updatedCategory);

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to process image",
                            "details", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Failed to update category image",
                            "details", e.getMessage()));
        }
    }
}