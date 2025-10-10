package com.MybookVault.controller;


import com.MybookVault.entity.User;
import com.MybookVault.payload.BooksDto;
import com.MybookVault.service.BooksService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/books")
public class BooksController {

    private final BooksService booksService;

    public BooksController(BooksService booksService) {
        this.booksService = booksService;
    }

    // =========================== GET BOOKS BY CATEGORY-WISE =============================

    @PostMapping("/get-books-by-category")
    public ResponseEntity<Map<String, Object>> getBooksByCategory(@RequestBody Map<String, String> request) {
        String categoryName = request.get("categoryName");

        List<BooksDto> books = booksService.getBooksByCategory(categoryName);

        Map<String, Object> response = new HashMap<>();
        response.put("books", books);
        response.put("count", books.size());

        return ResponseEntity.ok(response);
    }

    // ======================== GET BOOKS BY CATEGORY & BOOK ID ==========================

    @PostMapping("/show-book-data")
    public ResponseEntity<BooksDto> showBooksData(@RequestBody Map<String, String> request) {
        String categoryName = request.get("categoryName");
        Long bookId = Long.parseLong(request.get("bookId"));

        BooksDto book = booksService.getbookData(categoryName, bookId);
        if (book == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        return ResponseEntity.ok(book);
    }

    // ================================= ADD NEW BOOKS ====================================

    @PostMapping("/add-new-book")
    public ResponseEntity<?> addNewBook(
            @RequestParam("title") String title,
            @RequestParam("author") String author,
            @RequestParam("publisher") String publisher,
            @RequestParam("published") LocalDateTime published,
            @RequestParam("description") String description,
            @RequestParam("price") Double price,
            @RequestParam("categoryName") String categoryName,
            @RequestParam(value = "coverImage", required = false) MultipartFile coverImage,
            @RequestParam(value = "bookPdf", required = false) MultipartFile bookPdf,
            @AuthenticationPrincipal User user
    ) {
        try {
//            String username = user.getUsername();

            // Pass all new fields to the service
            BooksDto savedBook = booksService.addNewBook(
                    title, author, publisher, published, description, price, categoryName, coverImage, bookPdf, user
            );

            if (savedBook == null) {
                return ResponseEntity
                        .status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("message", "Book could not be created"));
            }

            return ResponseEntity.ok(savedBook);

        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to create book", "error", e.getMessage()));
        }
    }


    // ============================= UPDATE EXISTING BOOKS ================================

    @PutMapping("/update-book")
    public ResponseEntity<?> updateBook(
            @RequestParam("bookId") Long bookId,
            @RequestParam("title") String title,
            @RequestParam("author") String author,
            @RequestParam("publisher") String publisher,
            @RequestParam("description") String description,
            @RequestParam("published") LocalDateTime published,
            @RequestParam("price") Double price,
            @RequestParam("categoryName") String categoryName,
            @RequestParam(value = "coverImage", required = false) MultipartFile coverImage,
            @RequestParam(value = "bookPdf", required = false) MultipartFile bookPdf,
            @AuthenticationPrincipal User user
    ) {
        try {
            String username = user.getUsername();
            BooksDto updatedBook = booksService.updateBook(
                    bookId, title, author, publisher, description, published, price, categoryName, coverImage, bookPdf, username);

            if (updatedBook == null) {
                return ResponseEntity
                        .status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("message", "Book could not be updated"));
            }

            return ResponseEntity.ok(updatedBook);

        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to update book", "error", e.getMessage()));
        }
    }

    // =============================== SOFT-DELETE BOOK ===================================

    @DeleteMapping("/delete-book")
    public ResponseEntity<?> deleteBook(@RequestParam Long bookId,
                                        @RequestParam String categoryName,
                                        @AuthenticationPrincipal User user) {
        try {
            booksService.deleteBook(bookId, categoryName, user);
            return ResponseEntity.ok("Book soft deleted successfully");

        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body("Invalid bookId format");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body("Unauthorized to delete this book");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("An error occurred while deleting the book");
        }
    }
}