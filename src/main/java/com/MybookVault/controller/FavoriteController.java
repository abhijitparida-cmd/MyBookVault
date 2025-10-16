package com.MybookVault.controller;

import com.MybookVault.entity.User;
import com.MybookVault.payload.FavoriteDto;
import com.MybookVault.service.FavoriteService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/favorites")
public class FavoriteController {

    private final FavoriteService favoriteService;

    public FavoriteController(FavoriteService favoriteService) {
        this.favoriteService = favoriteService;
    }

    // =============================== GET FAVORITE BOOK ==================================

    @GetMapping("/get-user-favorites/{category}")
    public ResponseEntity<?> getFavoritesByCategory(
            @AuthenticationPrincipal User user,
            @PathVariable String category) {

        String username = user.getUsername();

        List<FavoriteDto> favorites = favoriteService.getUserFavoritesByCategory(username, category);

        return ResponseEntity.ok(Map.of("favorites", favorites));
    }

    @GetMapping("/get-user-favorites")
    public ResponseEntity<?> getFavorites(
            @AuthenticationPrincipal User user) {

        String username = user.getUsername();

        List<FavoriteDto> favorites = favoriteService.getUserFavorites(username);

        return ResponseEntity.ok(Map.of("favorites", favorites));
    }

    // =============================== ADD FAVORITE BOOK ==================================

    @PostMapping("/add-to-favorites")
    public ResponseEntity<?> addFavorites(@RequestBody FavoriteDto request,
                                          @AuthenticationPrincipal User user) {

        favoriteService.addToFavorites(user, request.getBookId(), request.getCategoryName());
        return new ResponseEntity<>("Add Book as Favorite", HttpStatus.OK);
    }

    // ============================== REMOVE FAVORITE BOOK ================================

    @PostMapping("/remove-from-favorites")
    public ResponseEntity<?> removeFavorites(@RequestBody FavoriteDto request,
                                          @AuthenticationPrincipal User user) {

        favoriteService.removeFromFavorites(user, request.getBookId(), request.getCategoryName());
        return new ResponseEntity<>("Remove Book from Favorite", HttpStatus.OK);
    }
}
