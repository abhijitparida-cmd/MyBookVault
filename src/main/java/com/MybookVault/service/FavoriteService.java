package com.MybookVault.service;

import com.MybookVault.payload.FavoriteDto;
import com.MybookVault.entity.Favorite;
import com.MybookVault.entity.User;
import com.MybookVault.repository.FavoriteRepository;
import com.MybookVault.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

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

    public List<FavoriteDto> getUserFavoritesByCategory(String username, String category) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return favoriteRepository.findByUserAndCategoryAndIsFavoriteTrue(user, category)
                .stream()
                .map(fav -> FavoriteDto.builder()
                        .bookId(fav.getBookId())
                        .category(fav.getCategory())
                        .userDto(userService.convertEntityToDto(fav.getUser()))
                        .build())
                .toList();
    }
}
