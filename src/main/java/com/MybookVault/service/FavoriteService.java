package com.MybookVault.service;

import com.MybookVault.payload.FavoriteDto;
import com.MybookVault.entity.Favorite;
import com.MybookVault.entity.User;
import com.MybookVault.repository.FavoriteRepository;
import com.MybookVault.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class FavoriteService {
    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;
    private final UserService userService;

    public FavoriteService(FavoriteRepository favoriteRepository, UserRepository userRepository, UserService userService) {
        this.favoriteRepository = favoriteRepository;
        this.userRepository = userRepository;
        this.userService = userService;
    }

    // ========================== GET FAVORITE BOOK BY CATEGORY ===========================

    public List<FavoriteDto> getUserFavoritesByCategory(String username, String category) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return favoriteRepository.findByUserAndCategoryAndIsFavoriteTrue(user, category)
                .stream()
                .map(fav -> FavoriteDto.builder()
                        .bookId(fav.getBookId())
                        .categoryName(fav.getCategory())
                        .userDto(userService.convertEntityToDto(fav.getUser()))
                        .build())
                .toList();
    }

    // =============================== GET FAVORITE BOOK ==================================

    public List<FavoriteDto> getUserFavorites(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return favoriteRepository.findByUserAndIsFavoriteTrue(user)
                .stream()
                .map(fav -> FavoriteDto.builder()
                        .bookId(fav.getBookId())
                        .categoryName(fav.getCategory())
                        .userDto(userService.convertEntityToDto(fav.getUser()))
                        .build())
                .toList();
    }

    // =============================== ADD FAVORITE BOOK ==================================

    public void addToFavorites(User user, Long bookId, String categoryName) {
        Optional<Favorite> existingFavorite = favoriteRepository
                .findByUserAndBookIdAndCategory(user, bookId, categoryName);

        if (existingFavorite.isPresent()) {
            Favorite favorite = existingFavorite.get();
            favorite.setFavorite(!favorite.isFavorite());
            favoriteRepository.save(favorite);
        } else {
            Favorite favorite = new Favorite();
            favorite.setUser(user);
            favorite.setBookId(bookId);
            favorite.setCategory(categoryName);
            favorite.setFavorite(true);
            favoriteRepository.save(favorite);
        }
    }

    // ============================== REMOVE FAVORITE BOOK ================================

    public void removeFromFavorites(User user, Long bookId, String categoryName) {
        Optional<Favorite> favoriteOpt = favoriteRepository
                .findByUserAndBookIdAndCategory(user, bookId, categoryName);

        if (favoriteOpt.isPresent()) {
            Favorite favorite = favoriteOpt.get();
            favorite.setFavorite(false);
            favoriteRepository.save(favorite);
        } else {
            throw new RuntimeException("Favorite not found for this user, book, and category");
        }
    }
}
