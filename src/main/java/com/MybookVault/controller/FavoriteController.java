package com.MybookVault.controller;

import com.MybookVault.entity.User;
import com.MybookVault.payload.FavoriteDto;
import com.MybookVault.service.FavoriteService;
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
    public ResponseEntity<?> getFavorites(
            @AuthenticationPrincipal User user,
            @PathVariable String category) {

        String username = user.getUsername();

        List<FavoriteDto> favorites = favoriteService.getUserFavoritesByCategory(username, category);

        return ResponseEntity.ok(Map.of("favorites", favorites));
    }
}
