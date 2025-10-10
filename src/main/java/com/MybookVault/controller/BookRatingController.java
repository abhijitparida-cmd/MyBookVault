package com.MybookVault.controller;

import com.MybookVault.entity.User;
import com.MybookVault.payload.BookRatingDto;
import com.MybookVault.service.BookRatingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1/ratings")
public class BookRatingController {

    private final BookRatingService bookRatingService; // Service that handles book operations

    public BookRatingController(BookRatingService bookRatingService) {
        this.bookRatingService = bookRatingService;
    }

    // ============================ UPDATE BOOK RATING  ==============================

    @PostMapping("/rate-book")
    public ResponseEntity<?> rateBook(@RequestBody BookRatingDto request,
                                      @AuthenticationPrincipal User user) {
        try {

            double updatedAverageRating = bookRatingService.updateBookRating(
                    request.getBookId(),
                    request.getCategoryName(),
                    request.getRating(),
                    user
            );

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Rating submitted successfully");
            response.put("averageRating", updatedAverageRating);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to submit rating"));
        }
    }

    // ============================== GET BOOK RATING  ===============================

    @PostMapping("/get-rating-per-book")
    public ResponseEntity<BookRatingDto> getUserRatingPerBook(
            @RequestBody BookRatingDto request,
            @AuthenticationPrincipal User userDetails) {

        if (userDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        Integer rating = bookRatingService.getUserRating(
                request.getBookId(),
                request.getCategoryName(),
                userDetails
        );

        BookRatingDto response = new BookRatingDto();
        response.setRating(rating != null ? rating : 0);

        return ResponseEntity.ok(response);
    }

    // ============================= ADD BOOK COMMENTS ===============================

    @PostMapping("/comments")
    public ResponseEntity<?> postComment(
            @RequestBody Map<String, Object> request,
            @AuthenticationPrincipal User user) {
        try {
            Long bookId = Long.parseLong(request.get("bookId").toString());
            String categoryName = request.get("categoryName").toString();
            String comment = request.get("comment").toString();
            int rating = Integer.parseInt(request.get("rating").toString());

            bookRatingService.addComment(bookId, categoryName, comment, rating, user);

            return ResponseEntity.ok(Map.of("message", "Comment posted successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // ============================= GET BOOK COMMENTS ===============================

    @PostMapping("/get-comments")
    public ResponseEntity<Map<String, Object>> getComments(@RequestBody Map<String, String> request) {
        try {
            Long bookId = Long.parseLong(request.get("bookId"));
            String categoryName = request.get("categoryName");

            // Fetch comments from service
            List<Map<String, Object>> comments = bookRatingService.getComments(bookId, categoryName);

            Map<String, Object> response = new HashMap<>();
            response.put("comments", comments);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("comments", Collections.emptyList());
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }
}
