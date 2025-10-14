package com.MybookVault.service;

import com.MybookVault.compressor.ImageCompressor;
import com.MybookVault.compressor.PdfCompressor;
import com.MybookVault.entity.Categories;
import com.MybookVault.entity.User;
import com.MybookVault.payload.BooksDto;
import com.MybookVault.entity.books.*;
import com.MybookVault.repository.CategoriesRepository;
import com.MybookVault.repository.UserRepository;
import com.MybookVault.repository.booksRepository.*;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.Base64;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BooksService {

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

    private final UserService userService;
    private final UserRepository userRepository;
    private final CategoriesRepository categoriesRepository;

    public BooksService(BiographyRepository biographyRepository,
                        ComicsRepository comicsRepository,
                        FantasyRepository fantasyRepository,
                        FictionRepository fictionRepository,
                        HistoryRepository historyRepository,
                        MysteryRepository mysteryRepository,
                        NovelsRepository novelsRepository,
                        PoetryRepository poetryRepository,
                        RomanceRepository romanceRepository,
                        ScienceFictionRepository scienceFictionRepository,
                        SelfHelpRepository selfHelpRepository,
                        StoriesRepository storiesRepository,
                        UserService userService,
                        UserRepository userRepository,
                        CategoriesRepository categoriesRepository) {
        this.biographyRepository = biographyRepository;
        this.comicsRepository = comicsRepository;
        this.fantasyRepository = fantasyRepository;
        this.fictionRepository = fictionRepository;
        this.historyRepository = historyRepository;
        this.mysteryRepository = mysteryRepository;
        this.novelsRepository = novelsRepository;
        this.poetryRepository = poetryRepository;
        this.romanceRepository = romanceRepository;
        this.scienceFictionRepository = scienceFictionRepository;
        this.selfHelpRepository = selfHelpRepository;
        this.storiesRepository = storiesRepository;
        this.userService = userService;
        this.userRepository = userRepository;
        this.categoriesRepository = categoriesRepository;
    }

    // =========================== GET BOOKS BY CATEGORY-WISE =============================

    public List<BooksDto> getBooksByCategory(String categoryName) {

        String normalized = categoryName.trim().toLowerCase().replace("_", " ");

        return switch (normalized) {
            case "biography" -> biographyRepository.findAll().stream()
                    .filter(book -> !book.isRemoved())
                    .map(book -> mapToDto(book, "Biography"))
                    .collect(Collectors.toList());
            case "comics" -> comicsRepository.findAll().stream()
                    .filter(book -> !book.isRemoved())
                    .map(book -> mapToDto(book, "Comics"))
                    .collect(Collectors.toList());
            case "fantasy" -> fantasyRepository.findAll().stream()
                    .filter(book -> !book.isRemoved())
                    .map(book -> mapToDto(book, "Fantasy"))
                    .collect(Collectors.toList());
            case "fiction" -> fictionRepository.findAll().stream()
                    .filter(book -> !book.isRemoved())
                    .map(book -> mapToDto(book, "Fiction"))
                    .collect(Collectors.toList());
            case "history" -> historyRepository.findAll().stream()
                    .filter(book -> !book.isRemoved())
                    .map(book -> mapToDto(book, "History"))
                    .collect(Collectors.toList());
            case "mystery" -> mysteryRepository.findAll().stream()
                    .filter(book -> !book.isRemoved())
                    .map(book -> mapToDto(book, "Mystery"))
                    .collect(Collectors.toList());
            case "novels" -> novelsRepository.findAll().stream()
                    .filter(book -> !book.isRemoved())
                    .map(book -> mapToDto(book, "Novels"))
                    .collect(Collectors.toList());
            case "poetry" -> poetryRepository.findAll().stream()
                    .filter(book -> !book.isRemoved())
                    .map(book -> mapToDto(book, "Poetry"))
                    .collect(Collectors.toList());
            case "romance" -> romanceRepository.findAll().stream()
                    .filter(book -> !book.isRemoved())
                    .map(book -> mapToDto(book, "Romance"))
                    .collect(Collectors.toList());
            case "science fiction", "sciencefiction" -> scienceFictionRepository.findAll().stream()
                    .filter(book -> !book.isRemoved())
                    .map(book -> mapToDto(book, "Science Fiction"))
                    .collect(Collectors.toList());
            case "self help", "selfhelp" -> selfHelpRepository.findAll().stream()
                    .filter(book -> !book.isRemoved())
                    .map(book -> mapToDto(book, "Self Help"))
                    .collect(Collectors.toList());
            case "stories" -> storiesRepository.findAll().stream()
                    .filter(book -> !book.isRemoved())
                    .map(book -> mapToDto(book, "Stories"))
                    .collect(Collectors.toList());
            default -> new ArrayList<>();
        };
    }

    // ======================== GET BOOKS BY CATEGORY & BOOK ID ==========================

    public BooksDto getbookData(String categoryName, Long bookId) {
        if (categoryName == null || categoryName.isEmpty()) {
            throw new IllegalArgumentException("Category name cannot be null or empty");
        }
        if (bookId == null) {
            throw new IllegalArgumentException("Book ID cannot be null");
        }

        String normalized = categoryName.trim().toLowerCase().replace("_", " ");

        return switch (normalized) {
            case "biography" -> biographyRepository.findById(bookId)
                    .map(book -> mapToDto(book, "Biography"))
                    .orElseThrow(() -> new RuntimeException("Biography book not found"));
            case "comics" -> comicsRepository.findById(bookId)
                    .map(book -> mapToDto(book, "Comics"))
                    .orElseThrow(() -> new RuntimeException("Comics book not found"));
            case "fantasy" -> fantasyRepository.findById(bookId)
                    .map(book -> mapToDto(book, "Fantasy"))
                    .orElseThrow(() -> new RuntimeException("Fantasy book not found"));
            case "fiction" -> fictionRepository.findById(bookId)
                    .map(book -> mapToDto(book, "Fiction"))
                    .orElseThrow(() -> new RuntimeException("Fiction book not found"));
            case "history" -> historyRepository.findById(bookId)
                    .map(book -> mapToDto(book, "History"))
                    .orElseThrow(() -> new RuntimeException("History book not found"));
            case "mystery" -> mysteryRepository.findById(bookId)
                    .map(book -> mapToDto(book, "Mystery"))
                    .orElseThrow(() -> new RuntimeException("Mystery book not found"));
            case "novels" -> novelsRepository.findById(bookId)
                    .map(book -> mapToDto(book, "Novels"))
                    .orElseThrow(() -> new RuntimeException("Novels book not found"));
            case "poetry" -> poetryRepository.findById(bookId)
                    .map(book -> mapToDto(book, "Poetry"))
                    .orElseThrow(() -> new RuntimeException("Poetry book not found"));
            case "romance" -> romanceRepository.findById(bookId)
                    .map(book -> mapToDto(book, "Romance"))
                    .orElseThrow(() -> new RuntimeException("Romance book not found"));
            case "science fiction", "sciencefiction" -> scienceFictionRepository.findById(bookId)
                    .map(book -> mapToDto(book, "Science Fiction"))
                    .orElseThrow(() -> new RuntimeException("Science Fiction book not found"));
            case "self help", "selfhelp" -> selfHelpRepository.findById(bookId)
                    .map(book -> mapToDto(book, "Self Help"))
                    .orElseThrow(() -> new RuntimeException("Self Help book not found"));
            case "stories" -> storiesRepository.findById(bookId)
                    .map(book -> mapToDto(book, "Stories"))
                    .orElseThrow(() -> new RuntimeException("Stories book not found"));
            default -> throw new IllegalArgumentException("Unknown category: " + categoryName);
        };
    }

    // ================================= ADD NEW BOOK ====================================

    public BooksDto addNewBook(String title,
                               String author,
                               String publisher,
                               LocalDateTime published,
                               String description,
                               Double price,
                               String categoryName,
                               MultipartFile coverImage,
                               MultipartFile bookPdf,
                               User userData) throws Exception {

        // 1. Verify user
        User user = userRepository.findByUsername(userData.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 2. Compress files
        byte[] compressedImage = coverImage != null && !coverImage.isEmpty()
                ? ImageCompressor.compressImage(coverImage, 0.6f) : null;

        byte[] compressedPdf = bookPdf != null && !bookPdf.isEmpty()
                ? PdfCompressor.compressPdf(bookPdf) : null;

        LocalDateTime createdAt = LocalDateTime.now();

        String normalized = categoryName.trim().toLowerCase().replace("_", " ");

        // 3. Save book
        Object savedBook = switch (normalized) {
            case "biography" -> biographyRepository.save(
                    Biography.builder().title(title).author(author)
                            .publisher(publisher).description(description)
                            .price(price).rating(0.0).isRemoved(false).published(published)
                            .image(compressedImage).pdf(compressedPdf)
                            .createdAt(createdAt).updatedAt(null).user(user).build());
            case "comics" -> comicsRepository.save(
                    Comics.builder().title(title).author(author)
                            .publisher(publisher).description(description)
                            .price(price).rating(0.0).isRemoved(false).published(published)
                            .image(compressedImage).pdf(compressedPdf)
                            .createdAt(createdAt).updatedAt(null).user(user).build());
            case "fantasy" -> fantasyRepository.save(
                    Fantasy.builder().title(title).author(author)
                            .publisher(publisher).description(description)
                            .price(price).rating(0.0).isRemoved(false).published(published)
                            .image(compressedImage).pdf(compressedPdf)
                            .createdAt(createdAt).updatedAt(null).user(user).build());
            case "fiction" -> fictionRepository.save(
                    Fiction.builder().title(title).author(author)
                            .publisher(publisher).description(description)
                            .price(price).rating(0.0).isRemoved(false).published(published)
                            .image(compressedImage).pdf(compressedPdf)
                            .createdAt(createdAt).updatedAt(null).user(user).build());
            case "history" -> historyRepository.save(
                    History.builder().title(title).author(author)
                            .publisher(publisher).description(description)
                            .price(price).rating(0.0).published(published)
                            .image(compressedImage).pdf(compressedPdf)
                            .createdAt(createdAt).updatedAt(null).user(user).build());
            case "mystery" -> mysteryRepository.save(
                    Mystery.builder().title(title).author(author)
                            .publisher(publisher).description(description)
                            .price(price).rating(0.0).isRemoved(false).published(published)
                            .image(compressedImage).pdf(compressedPdf)
                            .createdAt(createdAt).updatedAt(null).user(user).build());
            case "novels" -> novelsRepository.save(
                    Novels.builder().title(title).author(author)
                            .publisher(publisher).description(description)
                            .price(price).rating(0.0).isRemoved(false).published(published)
                            .image(compressedImage).pdf(compressedPdf)
                            .createdAt(createdAt).updatedAt(null).user(user).build());
            case "poetry" -> poetryRepository.save(
                    Poetry.builder().title(title).author(author)
                            .publisher(publisher).description(description)
                            .price(price).rating(0.0).isRemoved(false).published(published)
                            .image(compressedImage).pdf(compressedPdf)
                            .createdAt(createdAt).updatedAt(null).user(user).build());
            case "romance" -> romanceRepository.save(
                    Romance.builder().title(title).author(author)
                            .publisher(publisher).description(description)
                            .price(price).rating(0.0).isRemoved(false).published(published)
                            .image(compressedImage).pdf(compressedPdf)
                            .createdAt(createdAt).updatedAt(null).user(user).build());
            case "science fiction", "sciencefiction" -> scienceFictionRepository.save(
                    ScienceFiction.builder().title(title).author(author)
                            .publisher(publisher).description(description)
                            .price(price).rating(0.0).isRemoved(false).published(published)
                            .image(compressedImage).pdf(compressedPdf)
                            .createdAt(createdAt).updatedAt(null).user(user).build());
            case "self help", "selfhelp" -> selfHelpRepository.save(
                    SelfHelp.builder().title(title).author(author)
                            .publisher(publisher).description(description)
                            .price(price).rating(0.0).isRemoved(false).published(published)
                            .image(compressedImage).pdf(compressedPdf)
                            .createdAt(createdAt).updatedAt(null).user(user).build());
            case "stories" -> storiesRepository.save(
                    Stories.builder().title(title).author(author)
                            .publisher(publisher).description(description)
                            .price(price).rating(0.0).isRemoved(false).published(published)
                            .image(compressedImage).pdf(compressedPdf)
                            .createdAt(createdAt).updatedAt(null).user(user).build());
            default -> throw new IllegalArgumentException("Invalid category: " + categoryName);
        };

        // 4. Update category count
        Categories category = categoriesRepository.findByCategoryName(normalized)
                .orElseGet(() -> {
                    Categories newCategory = new Categories();
                    newCategory.setCategoryName(normalized);
                    newCategory.setCount(0);
                    newCategory.setIsDeleted(false);
                    return newCategory;
                });

        category.setCount(category.getCount() + 1);
        categoriesRepository.save(category);

        // 5. Convert to DTO
        return mapToDto(savedBook, categoryName);
    }

    // ============================= UPDATE EXISTING BOOKS ================================

    public BooksDto updateBook(Long bookId,
                               String title,
                               String author,
                               String publisher,
                               String description,
                               LocalDateTime published,
                               Double price,
                               String categoryName,
                               MultipartFile coverImage,
                               MultipartFile bookPdf,
                               String username) throws Exception {

        // 1. Verify user
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 2. Normalize category name
        String normalized = categoryName.trim().toLowerCase().replace("_", " ");

        // 3. Compress new files if provided
        byte[] compressedImage = (coverImage != null && !coverImage.isEmpty())
                ? ImageCompressor.compressImage(coverImage, 0.6f)
                : null;

        byte[] compressedPdf = (bookPdf != null && !bookPdf.isEmpty())
                ? PdfCompressor.compressPdf(bookPdf)
                : null;

        LocalDateTime updatedAt = LocalDateTime.now();

        // 4. Switch by category and update — preserving existing rating
        Object updatedBook = switch (normalized) {
            case "biography" -> biographyRepository.findById(bookId).map(book -> {
                if (!book.getUser().equals(user))
                    throw new RuntimeException("Unauthorized to update this book");
                book.setTitle(title != null ? title : book.getTitle());
                book.setAuthor(author != null ? author : book.getAuthor());
                book.setPublisher(publisher != null ? publisher : book.getPublisher());
                book.setDescription(description != null ? description : book.getDescription());
                book.setPublished(published != null ? published : book.getPublished());
                book.setPrice(price != null ? price : book.getPrice());
                if (compressedImage != null) book.setImage(compressedImage);
                if (compressedPdf != null) book.setPdf(compressedPdf);
                book.setRemoved(false);
                book.setRating(book.getRating());
                book.setUpdatedAt(updatedAt);
                return biographyRepository.save(book);
            }).orElseThrow(() -> new RuntimeException("Book not found"));
            case "comics" -> comicsRepository.findById(bookId).map(book -> {
                if (!book.getUser().equals(user))
                    throw new RuntimeException("Unauthorized to update this book");
                book.setTitle(title != null ? title : book.getTitle());
                book.setAuthor(author != null ? author : book.getAuthor());
                book.setPublisher(publisher != null ? publisher : book.getPublisher());
                book.setDescription(description != null ? description : book.getDescription());
                book.setPublished(published != null ? published : book.getPublished());
                book.setPrice(price != null ? price : book.getPrice());
                if (compressedImage != null) book.setImage(compressedImage);
                if (compressedPdf != null) book.setPdf(compressedPdf);
                book.setRemoved(false);
                book.setRating(book.getRating());
                book.setUpdatedAt(updatedAt);
                return comicsRepository.save(book);
            }).orElseThrow(() -> new RuntimeException("Book not found"));
            case "fantasy" -> fantasyRepository.findById(bookId).map(book -> {
                if (!book.getUser().equals(user))
                    throw new RuntimeException("Unauthorized to update this book");
                book.setTitle(title != null ? title : book.getTitle());
                book.setAuthor(author != null ? author : book.getAuthor());
                book.setPublisher(publisher != null ? publisher : book.getPublisher());
                book.setDescription(description != null ? description : book.getDescription());
                book.setPublished(published != null ? published : book.getPublished());
                book.setPrice(price != null ? price : book.getPrice());
                if (compressedImage != null) book.setImage(compressedImage);
                if (compressedPdf != null) book.setPdf(compressedPdf);
                book.setRemoved(false);
                book.setRating(book.getRating());
                book.setUpdatedAt(updatedAt);
                return fantasyRepository.save(book);
            }).orElseThrow(() -> new RuntimeException("Book not found"));
            case "fiction" -> fictionRepository.findById(bookId).map(book -> {
                if (!book.getUser().equals(user))
                    throw new RuntimeException("Unauthorized to update this book");
                book.setTitle(title != null ? title : book.getTitle());
                book.setAuthor(author != null ? author : book.getAuthor());
                book.setPublisher(publisher != null ? publisher : book.getPublisher());
                book.setDescription(description != null ? description : book.getDescription());
                book.setPublished(published != null ? published : book.getPublished());
                book.setPrice(price != null ? price : book.getPrice());
                if (compressedImage != null) book.setImage(compressedImage);
                if (compressedPdf != null) book.setPdf(compressedPdf);
                book.setRemoved(false);
                book.setRating(book.getRating());
                book.setUpdatedAt(updatedAt);
                return fictionRepository.save(book);
            }).orElseThrow(() -> new RuntimeException("Book not found"));
            case "history" -> historyRepository.findById(bookId).map(book -> {
                if (!book.getUser().equals(user))
                    throw new RuntimeException("Unauthorized to update this book");
                book.setTitle(title != null ? title : book.getTitle());
                book.setAuthor(author != null ? author : book.getAuthor());
                book.setPublisher(publisher != null ? publisher : book.getPublisher());
                book.setDescription(description != null ? description : book.getDescription());
                book.setPublished(published != null ? published : book.getPublished());
                book.setPrice(price != null ? price : book.getPrice());
                if (compressedImage != null) book.setImage(compressedImage);
                if (compressedPdf != null) book.setPdf(compressedPdf);
                book.setRemoved(false);
                book.setRating(book.getRating());
                book.setUpdatedAt(updatedAt);
                return historyRepository.save(book);
            }).orElseThrow(() -> new RuntimeException("Book not found"));
            case "mystery" -> mysteryRepository.findById(bookId).map(book -> {
                if (!book.getUser().equals(user))
                    throw new RuntimeException("Unauthorized to update this book");
                book.setTitle(title != null ? title : book.getTitle());
                book.setAuthor(author != null ? author : book.getAuthor());
                book.setPublisher(publisher != null ? publisher : book.getPublisher());
                book.setDescription(description != null ? description : book.getDescription());
                book.setPublished(published != null ? published : book.getPublished());
                book.setPrice(price != null ? price : book.getPrice());
                if (compressedImage != null) book.setImage(compressedImage);
                if (compressedPdf != null) book.setPdf(compressedPdf);
                book.setRemoved(false);
                book.setRating(book.getRating());
                book.setUpdatedAt(updatedAt);
                return mysteryRepository.save(book);
            }).orElseThrow(() -> new RuntimeException("Book not found"));
            case "novels" -> novelsRepository.findById(bookId).map(book -> {
                if (!book.getUser().equals(user))
                    throw new RuntimeException("Unauthorized to update this book");
                book.setTitle(title != null ? title : book.getTitle());
                book.setAuthor(author != null ? author : book.getAuthor());
                book.setPublisher(publisher != null ? publisher : book.getPublisher());
                book.setDescription(description != null ? description : book.getDescription());
                book.setPublished(published != null ? published : book.getPublished());
                book.setPrice(price != null ? price : book.getPrice());
                if (compressedImage != null) book.setImage(compressedImage);
                if (compressedPdf != null) book.setPdf(compressedPdf);
                book.setRemoved(false);
                book.setRating(book.getRating());
                book.setUpdatedAt(updatedAt);
                return novelsRepository.save(book);
            }).orElseThrow(() -> new RuntimeException("Book not found"));
            case "poetry" -> poetryRepository.findById(bookId).map(book -> {
                if (!book.getUser().equals(user))
                    throw new RuntimeException("Unauthorized to update this book");
                book.setTitle(title != null ? title : book.getTitle());
                book.setAuthor(author != null ? author : book.getAuthor());
                book.setPublisher(publisher != null ? publisher : book.getPublisher());
                book.setDescription(description != null ? description : book.getDescription());
                book.setPublished(published != null ? published : book.getPublished());
                book.setPrice(price != null ? price : book.getPrice());
                if (compressedImage != null) book.setImage(compressedImage);
                if (compressedPdf != null) book.setPdf(compressedPdf);
                book.setRemoved(false);
                book.setRating(book.getRating());
                book.setUpdatedAt(updatedAt);
                return poetryRepository.save(book);
            }).orElseThrow(() -> new RuntimeException("Book not found"));
            case "romance" -> romanceRepository.findById(bookId).map(book -> {
                if (!book.getUser().equals(user))
                    throw new RuntimeException("Unauthorized to update this book");
                book.setTitle(title != null ? title : book.getTitle());
                book.setAuthor(author != null ? author : book.getAuthor());
                book.setPublisher(publisher != null ? publisher : book.getPublisher());
                book.setDescription(description != null ? description : book.getDescription());
                book.setPublished(published != null ? published : book.getPublished());
                book.setPrice(price != null ? price : book.getPrice());
                if (compressedImage != null) book.setImage(compressedImage);
                if (compressedPdf != null) book.setPdf(compressedPdf);
                book.setRemoved(false);
                book.setRating(book.getRating());
                book.setUpdatedAt(updatedAt);
                return romanceRepository.save(book);
            }).orElseThrow(() -> new RuntimeException("Book not found"));
            case "science fiction", "sciencefiction" -> scienceFictionRepository.findById(bookId).map(book -> {
                if (!book.getUser().equals(user))
                    throw new RuntimeException("Unauthorized to update this book");
                book.setTitle(title != null ? title : book.getTitle());
                book.setAuthor(author != null ? author : book.getAuthor());
                book.setPublisher(publisher != null ? publisher : book.getPublisher());
                book.setDescription(description != null ? description : book.getDescription());
                book.setPublished(published != null ? published : book.getPublished());
                book.setPrice(price != null ? price : book.getPrice());
                if (compressedImage != null) book.setImage(compressedImage);
                if (compressedPdf != null) book.setPdf(compressedPdf);
                book.setRemoved(false);
                book.setRating(book.getRating());
                book.setUpdatedAt(updatedAt);
                return scienceFictionRepository.save(book);
            }).orElseThrow(() -> new RuntimeException("Book not found"));
            case "self help", "selfhelp" -> selfHelpRepository.findById(bookId).map(book -> {
                if (!book.getUser().equals(user))
                    throw new RuntimeException("Unauthorized to update this book");
                book.setTitle(title != null ? title : book.getTitle());
                book.setAuthor(author != null ? author : book.getAuthor());
                book.setPublisher(publisher != null ? publisher : book.getPublisher());
                book.setDescription(description != null ? description : book.getDescription());
                book.setPublished(published != null ? published : book.getPublished());
                book.setPrice(price != null ? price : book.getPrice());
                if (compressedImage != null) book.setImage(compressedImage);
                if (compressedPdf != null) book.setPdf(compressedPdf);
                book.setRemoved(false);
                book.setRating(book.getRating());
                book.setUpdatedAt(updatedAt);
                return selfHelpRepository.save(book);
            }).orElseThrow(() -> new RuntimeException("Book not found"));
            case "stories" -> storiesRepository.findById(bookId).map(book -> {
                if (!book.getUser().equals(user))
                    throw new RuntimeException("Unauthorized to update this book");
                book.setTitle(title != null ? title : book.getTitle());
                book.setAuthor(author != null ? author : book.getAuthor());
                book.setPublisher(publisher != null ? publisher : book.getPublisher());
                book.setDescription(description != null ? description : book.getDescription());
                book.setPublished(published != null ? published : book.getPublished());
                book.setPrice(price != null ? price : book.getPrice());
                if (compressedImage != null) book.setImage(compressedImage);
                if (compressedPdf != null) book.setPdf(compressedPdf);
                book.setRemoved(false);
                book.setRating(book.getRating());
                book.setUpdatedAt(updatedAt);
                return storiesRepository.save(book);
            }).orElseThrow(() -> new RuntimeException("Book not found"));
            default -> throw new IllegalArgumentException("Invalid category: " + categoryName);
        };

        // 5. Return updated DTO
        return mapToDto(updatedBook, categoryName);
    }

    // =============================== SOFT-DELETE BOOK ===================================

    public void deleteBook(Long bookId, String categoryName, User user) {

        if (user.getUsername() == null) {
            throw new IllegalArgumentException("Invalid user: " + null);
        }
        String normalized = categoryName.trim().toLowerCase().replace("_", " ");

        switch (normalized) {
            case "biography" -> biographyRepository.findById(bookId).ifPresentOrElse(book -> {
                book.setRemoved(true);
                biographyRepository.save(book);
            }, () -> { throw new IllegalArgumentException("Book not found"); });

            case "comics" -> comicsRepository.findById(bookId).ifPresentOrElse(book -> {
                book.setRemoved(true);
                comicsRepository.save(book);
            }, () -> { throw new IllegalArgumentException("Book not found"); });

            case "fantasy" -> fantasyRepository.findById(bookId).ifPresentOrElse(book -> {
                book.setRemoved(true);
                fantasyRepository.save(book);
            }, () -> { throw new IllegalArgumentException("Book not found"); });

            case "fiction" -> fictionRepository.findById(bookId).ifPresentOrElse(book -> {
                book.setRemoved(true);
                fictionRepository.save(book);
            }, () -> { throw new IllegalArgumentException("Book not found"); });

            case "history" -> historyRepository.findById(bookId).ifPresentOrElse(book -> {
                book.setRemoved(true);
                historyRepository.save(book);
            }, () -> { throw new IllegalArgumentException("Book not found"); });

            case "mystery" -> mysteryRepository.findById(bookId).ifPresentOrElse(book -> {
                book.setRemoved(true);
                mysteryRepository.save(book);
            }, () -> { throw new IllegalArgumentException("Book not found"); });

            case "novels" -> novelsRepository.findById(bookId).ifPresentOrElse(book -> {
                book.setRemoved(true);
                novelsRepository.save(book);
            }, () -> { throw new IllegalArgumentException("Book not found"); });

            case "poetry" -> poetryRepository.findById(bookId).ifPresentOrElse(book -> {
                book.setRemoved(true);
                poetryRepository.save(book);
            }, () -> { throw new IllegalArgumentException("Book not found"); });

            case "romance" -> romanceRepository.findById(bookId).ifPresentOrElse(book -> {
                book.setRemoved(true);
                romanceRepository.save(book);
            }, () -> { throw new IllegalArgumentException("Book not found"); });

            case "science fiction", "sciencefiction" -> scienceFictionRepository.findById(bookId).ifPresentOrElse(book -> {
                book.setRemoved(true);
                scienceFictionRepository.save(book);
            }, () -> { throw new IllegalArgumentException("Book not found"); });

            case "self help", "selfhelp" -> selfHelpRepository.findById(bookId).ifPresentOrElse(book -> {
                book.setRemoved(true);
                selfHelpRepository.save(book);
            }, () -> { throw new IllegalArgumentException("Book not found"); });

            case "stories" -> storiesRepository.findById(bookId).ifPresentOrElse(book -> {
                book.setRemoved(true);
                storiesRepository.save(book);
            }, () -> { throw new IllegalArgumentException("Book not found"); });

            default -> throw new IllegalArgumentException("Invalid category: " + categoryName);
        }
    }

    // ============================== CONVERT ENTITY TO DTO ===============================

    private BooksDto mapToDto(Object book, String categoryName) {
        if (book instanceof Biography b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPublisher(), b.getPublished(),
                    b.getDescription(), b.getPrice(), b.getRating(), b.getImage(), b.getPdf(),
                    b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof Comics b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPublisher(), b.getPublished(),
                    b.getDescription(), b.getPrice(), b.getRating(), b.getImage(), b.getPdf(),
                    b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof Fantasy b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPublisher(), b.getPublished(),
                    b.getDescription(), b.getPrice(), b.getRating(), b.getImage(), b.getPdf(),
                    b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof Fiction b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPublisher(), b.getPublished(),
                    b.getDescription(), b.getPrice(), b.getRating(), b.getImage(), b.getPdf(),
                    b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof History b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPublisher(), b.getPublished(),
                    b.getDescription(), b.getPrice(), b.getRating(), b.getImage(), b.getPdf(),
                    b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof Mystery b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPublisher(), b.getPublished(),
                    b.getDescription(), b.getPrice(), b.getRating(), b.getImage(), b.getPdf(),
                    b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof Novels b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPublisher(), b.getPublished(),
                    b.getDescription(), b.getPrice(), b.getRating(), b.getImage(), b.getPdf(),
                    b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof Poetry b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPublisher(), b.getPublished(),
                    b.getDescription(), b.getPrice(), b.getRating(), b.getImage(), b.getPdf(),
                    b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof Romance b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPublisher(), b.getPublished(),
                    b.getDescription(), b.getPrice(), b.getRating(), b.getImage(), b.getPdf(),
                    b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof ScienceFiction b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPublisher(), b.getPublished(),
                    b.getDescription(), b.getPrice(), b.getRating(), b.getImage(), b.getPdf(),
                    b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof SelfHelp b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPublisher(), b.getPublished(),
                    b.getDescription(), b.getPrice(), b.getRating(), b.getImage(), b.getPdf(),
                    b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof Stories b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPublisher(), b.getPublished(),
                    b.getDescription(), b.getPrice(), b.getRating(), b.getImage(), b.getPdf(),
                    b.getCreatedAt(), categoryName, b.getUser());
        }
        return null;
    }

    // ============================== BUILD DTO METHOD ====================================

    private BooksDto buildDto(Long id, String title, String author, String publisher, LocalDateTime published,
                              String description, double price, double rating,
                              byte[] image, byte[] pdf,
                              LocalDateTime createdAt, String categoryName, User user) {

        return BooksDto.builder()
                .bookId(id)
                .title(title)
                .author(author)
                .publisher(publisher)
                .published(published)
                .description(description)
                .price(price)
                .rating(rating)
                .base64CoverBookImage(image != null ? Base64.getEncoder().encodeToString(image) : null)
                .base64Pdf(pdf != null ? Base64.getEncoder().encodeToString(pdf) : null)
                .createdAt(createdAt)
                .categoryName(categoryName)
                .userDto(userService.convertEntityToDto(user))
                .build();
    }
}
