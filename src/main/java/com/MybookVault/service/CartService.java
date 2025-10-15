package com.MybookVault.service;

import com.MybookVault.entity.*;
import com.MybookVault.entity.books.*;
import com.MybookVault.payload.BooksDto;
import com.MybookVault.payload.CartDto;
import com.MybookVault.payload.UserDto;
import com.MybookVault.repository.CartRepository;
import com.MybookVault.repository.booksRepository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Base64;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CartService {

    private final BiographyRepository biographyRepository;
    private final ComicsRepository comicsRepository;
    private final FantasyRepository fantasyRepository;
    private final FictionRepository fictionRepository;
    private final HistoryRepository historyRepository;
    private final MysteryRepository mysteryRepository;
    private final NovelsRepository novelsRepository;
    private final PoetryRepository poetryRepository;
    private final RomanceRepository romanceRepository;
    private final ScienceFictionRepository scienceFictionRepository;
    private final SelfHelpRepository selfHelpRepository;
    private final StoriesRepository storiesRepository;

    private final CartRepository cartRepository;

    // =============================== ADD BOOKS TO CART ==================================
    
    public CartDto addToCart(User user, Long bookId, int quantity, String categoryName) {

        // 1️⃣ Check if book already exists in cart
        Optional<Cart> existingCart = cartRepository.findByBookIdAndUserAndCategoryName(bookId, user, categoryName);
        Cart cart;
        if (existingCart.isPresent()) {
            cart = existingCart.get();
            cart.setQuantity(cart.getQuantity() + quantity);
            cart.setRemoved(false);
        } else {
            cart = new Cart();
            cart.setUser(user);
            cart.setBookId(bookId);
            cart.setQuantity(quantity);
            cart.setCategoryName(categoryName);
            cart.setRemoved(false);
        }

        Cart savedCart = cartRepository.save(cart);

        // 2️⃣ Build CartDto
        return buildCartDto(savedCart);
    }

    // ============================== GET BOOKS FROM CART =================================

    public List<CartDto> getBooksAddedToCartByUser(User user) {
        if (user == null) {
            return List.of();
        }

        List<Cart> carts = cartRepository.findByUser(user);
        if (carts.isEmpty()) {
            return List.of();
        }

        return carts.stream()
                .filter(cart -> !cart.isRemoved()) // only carts not removed
                .map(this::buildCartDto)
                .filter(cartDto -> cartDto.getBooksDto() != null) // only include if book exists and is not removed
                .toList();
    }

    // ============================ BUILD CART DTO METHOD =================================
    
    private CartDto buildCartDto(Cart cart) {
        User user = cart.getUser();
        UserDto userDto = UserDto.builder()
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .mobile(user.getMobile())
                .gender(user.getGender())
                .username(user.getUsername())
                .role(user.getRole())
                .createdAt(user.getCreatedAt())
                .build();

        BooksDto booksDto = getBooksDtoByCategory(cart.getCategoryName(), cart.getBookId());

        return CartDto.builder()
                .categoryName(cart.getCategoryName())
                .quantity(cart.getQuantity())
                .booksDto(booksDto)
                .userDto(userDto)
                .isRemoved(cart.isRemoved())
                .build();
    }

    // ============================ GET BOOKS DTO BY CATEGORY =================================

    private BooksDto getBooksDtoByCategory(String categoryName, Long bookId) {
        switch (categoryName.toLowerCase()) {
            case "biography":
                return biographyRepository.findById(bookId)
                        .filter(b -> !b.isRemoved()) // only if not removed
                        .map(b -> mapBiographyToDto(b, categoryName))
                        .orElse(null);
            case "comics":
                return comicsRepository.findById(bookId)
                        .filter(c -> !c.isRemoved())
                        .map(c -> mapComicsToDto(c, categoryName))
                        .orElse(null);
            case "fantasy":
                return fantasyRepository.findById(bookId)
                        .filter(f -> !f.isRemoved())
                        .map(f -> mapFantasyToDto(f, categoryName))
                        .orElse(null);
            case "fiction":
                return fictionRepository.findById(bookId)
                        .filter(f -> !f.isRemoved())
                        .map(f -> mapFictionToDto(f, categoryName))
                        .orElse(null);
            case "history":
                return historyRepository.findById(bookId)
                        .filter(h -> !h.isRemoved())
                        .map(h -> mapHistoryToDto(h, categoryName))
                        .orElse(null);
            case "mystery":
                return mysteryRepository.findById(bookId)
                        .filter(m -> !m.isRemoved())
                        .map(m -> mapMysteryToDto(m, categoryName))
                        .orElse(null);
            case "novels":
                return novelsRepository.findById(bookId)
                        .filter(n -> !n.isRemoved())
                        .map(n -> mapNovelsToDto(n, categoryName))
                        .orElse(null);
            case "poetry":
                return poetryRepository.findById(bookId)
                        .filter(p -> !p.isRemoved())
                        .map(p -> mapPoetryToDto(p, categoryName))
                        .orElse(null);
            case "romance":
                return romanceRepository.findById(bookId)
                        .filter(r -> !r.isRemoved())
                        .map(r -> mapRomanceToDto(r, categoryName))
                        .orElse(null);
            case "science fiction":
            case "sciencefiction":
                return scienceFictionRepository.findById(bookId)
                        .filter(s -> !s.isRemoved())
                        .map(s -> mapScienceFictionToDto(s, categoryName))
                        .orElse(null);
            case "self help":
            case "selfhelp":
                return selfHelpRepository.findById(bookId)
                        .filter(s -> !s.isRemoved())
                        .map(s -> mapSelfHelpToDto(s, categoryName))
                        .orElse(null);
            case "stories":
                return storiesRepository.findById(bookId)
                        .filter(s -> !s.isRemoved())
                        .map(s -> mapStoriesToDto(s, categoryName))
                        .orElse(null);
            default:
                throw new RuntimeException("Invalid category: " + categoryName);
        }
    }

    // ============================ MAPPING METHODS =================================
    
    private BooksDto mapBiographyToDto(Biography b, String categoryName) {
        return BooksDto.builder()
                .bookId(b.getId())
                .title(b.getTitle())
                .author(b.getAuthor())
                .publisher(b.getPublisher())
                .published(b.getPublished())
                .description(b.getDescription())
                .price(b.getPrice())
                .rating(b.getRating())
                .base64CoverBookImage(b.getImage() != null ? Base64.getEncoder().encodeToString(b.getImage()) : null)
                .base64Pdf(b.getPdf() != null ? Base64.getEncoder().encodeToString(b.getPdf()) : null)
                .createdAt(b.getCreatedAt())
                .categoryName(categoryName)
                .build();
    }

    private BooksDto mapComicsToDto(Comics b, String categoryName) {
        return BooksDto.builder()
                .bookId(b.getId())
                .title(b.getTitle())
                .author(b.getAuthor())
                .publisher(b.getPublisher())
                .published(b.getPublished())
                .description(b.getDescription())
                .price(b.getPrice())
                .rating(b.getRating())
                .base64CoverBookImage(b.getImage() != null ? Base64.getEncoder().encodeToString(b.getImage()) : null)
                .base64Pdf(b.getPdf() != null ? Base64.getEncoder().encodeToString(b.getPdf()) : null)
                .createdAt(b.getCreatedAt())
                .categoryName(categoryName)
                .build();
    }

    private BooksDto mapFantasyToDto(Fantasy b, String categoryName) {
        return BooksDto.builder()
                .bookId(b.getId())
                .title(b.getTitle())
                .author(b.getAuthor())
                .publisher(b.getPublisher())
                .published(b.getPublished())
                .description(b.getDescription())
                .price(b.getPrice())
                .rating(b.getRating())
                .base64CoverBookImage(b.getImage() != null ? Base64.getEncoder().encodeToString(b.getImage()) : null)
                .base64Pdf(b.getPdf() != null ? Base64.getEncoder().encodeToString(b.getPdf()) : null)
                .createdAt(b.getCreatedAt())
                .categoryName(categoryName)
                .build();
    }

    private BooksDto mapFictionToDto(Fiction b, String categoryName) {
        return BooksDto.builder()
                .bookId(b.getId())
                .title(b.getTitle())
                .author(b.getAuthor())
                .publisher(b.getPublisher())
                .published(b.getPublished())
                .description(b.getDescription())
                .price(b.getPrice())
                .rating(b.getRating())
                .base64CoverBookImage(b.getImage() != null ? Base64.getEncoder().encodeToString(b.getImage()) : null)
                .base64Pdf(b.getPdf() != null ? Base64.getEncoder().encodeToString(b.getPdf()) : null)
                .createdAt(b.getCreatedAt())
                .categoryName(categoryName)
                .build();
    }

    private BooksDto mapHistoryToDto(History b, String categoryName) {
        return BooksDto.builder()
                .bookId(b.getId())
                .title(b.getTitle())
                .author(b.getAuthor())
                .publisher(b.getPublisher())
                .published(b.getPublished())
                .description(b.getDescription())
                .price(b.getPrice())
                .rating(b.getRating())
                .base64CoverBookImage(b.getImage() != null ? Base64.getEncoder().encodeToString(b.getImage()) : null)
                .base64Pdf(b.getPdf() != null ? Base64.getEncoder().encodeToString(b.getPdf()) : null)
                .createdAt(b.getCreatedAt())
                .categoryName(categoryName)
                .build();
    }

    private BooksDto mapMysteryToDto(Mystery b, String categoryName) {
        return BooksDto.builder()
                .bookId(b.getId())
                .title(b.getTitle())
                .author(b.getAuthor())
                .publisher(b.getPublisher())
                .published(b.getPublished())
                .description(b.getDescription())
                .price(b.getPrice())
                .rating(b.getRating())
                .base64CoverBookImage(b.getImage() != null ? Base64.getEncoder().encodeToString(b.getImage()) : null)
                .base64Pdf(b.getPdf() != null ? Base64.getEncoder().encodeToString(b.getPdf()) : null)
                .createdAt(b.getCreatedAt())
                .categoryName(categoryName)
                .build();
    }

    private BooksDto mapNovelsToDto(Novels b, String categoryName) {
        return BooksDto.builder()
                .bookId(b.getId())
                .title(b.getTitle())
                .author(b.getAuthor())
                .publisher(b.getPublisher())
                .published(b.getPublished())
                .description(b.getDescription())
                .price(b.getPrice())
                .rating(b.getRating())
                .base64CoverBookImage(b.getImage() != null ? Base64.getEncoder().encodeToString(b.getImage()) : null)
                .base64Pdf(b.getPdf() != null ? Base64.getEncoder().encodeToString(b.getPdf()) : null)
                .createdAt(b.getCreatedAt())
                .categoryName(categoryName)
                .build();
    }

    private BooksDto mapPoetryToDto(Poetry b, String categoryName) {
        return BooksDto.builder()
                .bookId(b.getId())
                .title(b.getTitle())
                .author(b.getAuthor())
                .publisher(b.getPublisher())
                .published(b.getPublished())
                .description(b.getDescription())
                .price(b.getPrice())
                .rating(b.getRating())
                .base64CoverBookImage(b.getImage() != null ? Base64.getEncoder().encodeToString(b.getImage()) : null)
                .base64Pdf(b.getPdf() != null ? Base64.getEncoder().encodeToString(b.getPdf()) : null)
                .createdAt(b.getCreatedAt())
                .categoryName(categoryName)
                .build();
    }

    private BooksDto mapRomanceToDto(Romance b, String categoryName) {
        return BooksDto.builder()
                .bookId(b.getId())
                .title(b.getTitle())
                .author(b.getAuthor())
                .publisher(b.getPublisher())
                .published(b.getPublished())
                .description(b.getDescription())
                .price(b.getPrice())
                .rating(b.getRating())
                .base64CoverBookImage(b.getImage() != null ? Base64.getEncoder().encodeToString(b.getImage()) : null)
                .base64Pdf(b.getPdf() != null ? Base64.getEncoder().encodeToString(b.getPdf()) : null)
                .createdAt(b.getCreatedAt())
                .categoryName(categoryName)
                .build();
    }

    private BooksDto mapScienceFictionToDto(ScienceFiction b, String categoryName) {
        return BooksDto.builder()
                .bookId(b.getId())
                .title(b.getTitle())
                .author(b.getAuthor())
                .publisher(b.getPublisher())
                .published(b.getPublished())
                .description(b.getDescription())
                .price(b.getPrice())
                .rating(b.getRating())
                .base64CoverBookImage(b.getImage() != null ? Base64.getEncoder().encodeToString(b.getImage()) : null)
                .base64Pdf(b.getPdf() != null ? Base64.getEncoder().encodeToString(b.getPdf()) : null)
                .createdAt(b.getCreatedAt())
                .categoryName(categoryName)
                .build();
    }

    private BooksDto mapSelfHelpToDto(SelfHelp b, String categoryName) {
        return BooksDto.builder()
                .bookId(b.getId())
                .title(b.getTitle())
                .author(b.getAuthor())
                .publisher(b.getPublisher())
                .published(b.getPublished())
                .description(b.getDescription())
                .price(b.getPrice())
                .rating(b.getRating())
                .base64CoverBookImage(b.getImage() != null ? Base64.getEncoder().encodeToString(b.getImage()) : null)
                .base64Pdf(b.getPdf() != null ? Base64.getEncoder().encodeToString(b.getPdf()) : null)
                .createdAt(b.getCreatedAt())
                .categoryName(categoryName)
                .build();
    }

    private BooksDto mapStoriesToDto(Stories b, String categoryName) {
        return BooksDto.builder()
                .bookId(b.getId())
                .title(b.getTitle())
                .author(b.getAuthor())
                .publisher(b.getPublisher())
                .published(b.getPublished())
                .description(b.getDescription())
                .price(b.getPrice())
                .rating(b.getRating())
                .base64CoverBookImage(b.getImage() != null ? Base64.getEncoder().encodeToString(b.getImage()) : null)
                .base64Pdf(b.getPdf() != null ? Base64.getEncoder().encodeToString(b.getPdf()) : null)
                .createdAt(b.getCreatedAt())
                .categoryName(categoryName)
                .build();
    }

    // ============================ REMOVE BOOKS FROM CART ================================

    @Transactional
    public boolean removeItemFromCart(Long bookId, String categoryName, User user) {
        try {
            if (user == null) {
                return false;
            }

            Cart cart = cartRepository.findByBookIdAndUserAndCategoryName(bookId,user,categoryName).get();
            cart.setQuantity(0);
            cart.setRemoved(true);
            cartRepository.save(cart);
            return true;
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    // ====================== UPDATE QUANTITY OF BOOKS FROM CART ==========================

    @Transactional
    public boolean updateQuantity(Long bookId, String categoryName, int quantity, User user) {
        Optional<Cart> cartItemOpt = cartRepository.findByBookIdAndUserAndCategoryName(bookId, user,categoryName);

        if (cartItemOpt.isEmpty()) {
            return false;
        }

        Cart cartItem = cartItemOpt.get();
        cartItem.setQuantity(quantity);
        cartRepository.save(cartItem);
        return true;
    }
}
