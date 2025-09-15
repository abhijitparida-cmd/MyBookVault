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

    // ================================= ADD NEW BOOKS ====================================

    public BooksDto addNewBook(String title,
                               String author,
                               Double price,
                               String categoryName,
                               MultipartFile coverImage,
                               MultipartFile bookPdf,
                               String username) throws Exception {

        // 1. Verify user
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 2. Compress files
        byte[] compressedImage = coverImage != null && !coverImage.isEmpty()
                ? ImageCompressor.compressImage(coverImage, 0.6f) : null;

        byte[] compressedPdf = bookPdf != null && !bookPdf.isEmpty()
                ? PdfCompressor.compressPdf(bookPdf) : null;

        LocalDateTime createdAt = LocalDateTime.now();

        String normalized = categoryName.trim().toLowerCase().replace("_", " ");

        // 3. Save book into the right repository
        Object savedBook = switch (normalized) {
            case "biography" -> biographyRepository.save(
                    Biography.builder().title(title).author(author).price(price).rating(0.0)
                            .image(compressedImage).pdf(compressedPdf).createdAt(createdAt).user(user).build()
            );
            case "comics" -> comicsRepository.save(
                    Comics.builder().title(title).author(author).price(price).rating(0.0)
                            .image(compressedImage).pdf(compressedPdf).createdAt(createdAt).user(user).build()
            );
            case "fantasy" -> fantasyRepository.save(
                    Fantasy.builder().title(title).author(author).price(price).rating(0.0)
                            .image(compressedImage).pdf(compressedPdf).createdAt(createdAt).user(user).build()
            );
            case "fiction" -> fictionRepository.save(
                    Fiction.builder().title(title).author(author).price(price).rating(0.0)
                            .image(compressedImage).pdf(compressedPdf).createdAt(createdAt).user(user).build()
            );
            case "history" -> historyRepository.save(
                    History.builder().title(title).author(author).price(price).rating(0.0)
                            .image(compressedImage).pdf(compressedPdf).createdAt(createdAt).user(user).build()
            );
            case "mystery" -> mysteryRepository.save(
                    Mystery.builder().title(title).author(author).price(price).rating(0.0)
                            .image(compressedImage).pdf(compressedPdf).createdAt(createdAt).user(user).build()
            );
            case "novels" -> novelsRepository.save(
                    Novels.builder().title(title).author(author).price(price).rating(0.0)
                            .image(compressedImage).pdf(compressedPdf).createdAt(createdAt).user(user).build()
            );
            case "poetry" -> poetryRepository.save(
                    Poetry.builder().title(title).author(author).price(price).rating(0.0)
                            .image(compressedImage).pdf(compressedPdf).createdAt(createdAt).user(user).build()
            );
            case "romance" -> romanceRepository.save(
                    Romance.builder().title(title).author(author).price(price).rating(0.0)
                            .image(compressedImage).pdf(compressedPdf).createdAt(createdAt).user(user).build()
            );
            case "science fiction","sciencefiction" -> scienceFictionRepository.save(
                    ScienceFiction.builder().title(title).author(author).price(price).rating(0.0)
                            .image(compressedImage).pdf(compressedPdf).createdAt(createdAt).user(user).build()
            );
            case "self help","selfhelp" -> selfHelpRepository.save(
                    SelfHelp.builder().title(title).author(author).price(price).rating(0.0)
                            .image(compressedImage).pdf(compressedPdf).createdAt(createdAt).user(user).build()
            );
            case "stories" -> storiesRepository.save(
                    Stories.builder().title(title).author(author).price(price).rating(0.0)
                            .image(compressedImage).pdf(compressedPdf).createdAt(createdAt).user(user).build()
            );
            default -> throw new IllegalArgumentException("Invalid category: " + categoryName);
        };

        // 4. Update count table
        Categories bookCount = categoriesRepository.findByCategoryName(normalized)
                .orElseGet(() -> {
                    Categories newCount = new Categories();
                    newCount.setCategoryName(normalized);
                    newCount.setCount(0);
                    newCount.setIsDeleted(false);
                    return newCount;
                });

        bookCount.setCount(bookCount.getCount() + 1);
        categoriesRepository.save(bookCount);

        // 5. Convert to DTO
        if (savedBook instanceof Biography b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPrice(),
                    b.getRating(), b.getImage(), b.getPdf(), b.getCreatedAt(), "Biography", b.getUser());
        } else if (savedBook instanceof Comics c) {
            return buildDto(c.getId(), c.getTitle(), c.getAuthor(), c.getPrice(),
                    c.getRating(), c.getImage(), c.getPdf(), c.getCreatedAt(), "Comics", c.getUser());
        } else if (savedBook instanceof Fantasy f) {
            return buildDto(f.getId(), f.getTitle(), f.getAuthor(), f.getPrice(),
                    f.getRating(), f.getImage(), f.getPdf(), f.getCreatedAt(), "Fantasy", f.getUser());
        } else if (savedBook instanceof Fiction f) {
            return buildDto(f.getId(), f.getTitle(), f.getAuthor(), f.getPrice(),
                    f.getRating(), f.getImage(), f.getPdf(), f.getCreatedAt(), "Fiction", f.getUser());
        } else if (savedBook instanceof History h) {
            return buildDto(h.getId(), h.getTitle(), h.getAuthor(), h.getPrice(),
                    h.getRating(), h.getImage(), h.getPdf(), h.getCreatedAt(), "History", h.getUser());
        } else if (savedBook instanceof Mystery m) {
            return buildDto(m.getId(), m.getTitle(), m.getAuthor(), m.getPrice(),
                    m.getRating(), m.getImage(), m.getPdf(), m.getCreatedAt(), "Mystery", m.getUser());
        } else if (savedBook instanceof Novels n) {
            return buildDto(n.getId(), n.getTitle(), n.getAuthor(), n.getPrice(),
                    n.getRating(), n.getImage(), n.getPdf(), n.getCreatedAt(), "Novels", n.getUser());
        } else if (savedBook instanceof Poetry p) {
            return buildDto(p.getId(), p.getTitle(), p.getAuthor(), p.getPrice(),
                    p.getRating(), p.getImage(), p.getPdf(), p.getCreatedAt(), "Poetry", p.getUser());
        } else if (savedBook instanceof Romance r) {
            return buildDto(r.getId(), r.getTitle(), r.getAuthor(), r.getPrice(),
                    r.getRating(), r.getImage(), r.getPdf(), r.getCreatedAt(), "Romance", r.getUser());
        } else if (savedBook instanceof ScienceFiction sf) {
            return buildDto(sf.getId(), sf.getTitle(), sf.getAuthor(), sf.getPrice(),
                    sf.getRating(), sf.getImage(), sf.getPdf(), sf.getCreatedAt(), "Science Fiction", sf.getUser());
        } else if (savedBook instanceof SelfHelp sh) {
            return buildDto(sh.getId(), sh.getTitle(), sh.getAuthor(), sh.getPrice(),
                    sh.getRating(), sh.getImage(), sh.getPdf(), sh.getCreatedAt(), "Self Help", sh.getUser());
        } else {
            Stories s = (Stories) savedBook;
            return buildDto(s.getId(), s.getTitle(), s.getAuthor(), s.getPrice(),
                    s.getRating(), s.getImage(), s.getPdf(), s.getCreatedAt(), "Stories", s.getUser());
        }
    }

    // =========================== GET BOOKS BY CATEGORY-WISE =============================

    public List<BooksDto> getBooksByCategory(String categoryName) {

        String normalized = categoryName.trim().toLowerCase().replace("_", " ");

        return switch (normalized) {
            case "biography" -> biographyRepository.findAll().stream()
                    .map(book -> mapToDto(book, "Biography"))
                    .collect(Collectors.toList());
            case "comics" -> comicsRepository.findAll().stream()
                    .map(book -> mapToDto(book, "Comics"))
                    .collect(Collectors.toList());
            case "fantasy" -> fantasyRepository.findAll().stream()
                    .map(book -> mapToDto(book, "Fantasy"))
                    .collect(Collectors.toList());
            case "fiction" -> fictionRepository.findAll().stream()
                    .map(book -> mapToDto(book, "Fiction"))
                    .collect(Collectors.toList());
            case "history" -> historyRepository.findAll().stream()
                    .map(book -> mapToDto(book, "History"))
                    .collect(Collectors.toList());
            case "mystery" -> mysteryRepository.findAll().stream()
                    .map(book -> mapToDto(book, "Mystery"))
                    .collect(Collectors.toList());
            case "novels" -> novelsRepository.findAll().stream()
                    .map(book -> mapToDto(book, "Novels"))
                    .collect(Collectors.toList());
            case "poetry" -> poetryRepository.findAll().stream()
                    .map(book -> mapToDto(book, "Poetry"))
                    .collect(Collectors.toList());
            case "romance" -> romanceRepository.findAll().stream()
                    .map(book -> mapToDto(book, "Romance"))
                    .collect(Collectors.toList());
            case "science fiction","sciencefiction" -> scienceFictionRepository.findAll().stream()
                    .map(book -> mapToDto(book, "Science Fiction"))
                    .collect(Collectors.toList());
            case "self help","selfhelp" -> selfHelpRepository.findAll().stream()
                    .map(book -> mapToDto(book, "Self Help"))
                    .collect(Collectors.toList());
            case "stories" -> storiesRepository.findAll().stream()
                    .map(book -> mapToDto(book, "Stories"))
                    .collect(Collectors.toList());
            default -> new ArrayList<>();
        };
    }

    // ============================== CONVERT ENTITY TO DTO ===============================

    private BooksDto mapToDto(Object book, String categoryName) {
        if (book instanceof Mystery b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPrice(), b.getRating(),
                    b.getImage(), b.getPdf(), b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof Fiction b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPrice(), b.getRating(),
                    b.getImage(), b.getPdf(), b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof ScienceFiction b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPrice(), b.getRating(),
                    b.getImage(), b.getPdf(), b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof Romance b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPrice(), b.getRating(),
                    b.getImage(), b.getPdf(), b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof Fantasy b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPrice(), b.getRating(),
                    b.getImage(), b.getPdf(), b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof Biography b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPrice(), b.getRating(),
                    b.getImage(), b.getPdf(), b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof History b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPrice(), b.getRating(),
                    b.getImage(), b.getPdf(), b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof SelfHelp b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPrice(), b.getRating(),
                    b.getImage(), b.getPdf(), b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof Comics b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPrice(), b.getRating(),
                    b.getImage(), b.getPdf(), b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof Novels b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPrice(), b.getRating(),
                    b.getImage(), b.getPdf(), b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof Poetry b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPrice(), b.getRating(),
                    b.getImage(), b.getPdf(), b.getCreatedAt(), categoryName, b.getUser());
        } else if (book instanceof Stories b) {
            return buildDto(b.getId(), b.getTitle(), b.getAuthor(), b.getPrice(), b.getRating(),
                    b.getImage(), b.getPdf(), b.getCreatedAt(), categoryName, b.getUser());
        }
        return null;
    }

    // ======================== RETURN BOOKS DTO FOR EVERY CATEGORY =======================

    private BooksDto buildDto(Long id, String title, String author, double price, double rating,
                              byte[] image, byte[] pdf,
                              java.time.LocalDateTime createdAt,
                              String categoryName,
                              com.MybookVault.entity.User user) {

        return BooksDto.builder()
                .bookId(id).title(title).author(author).price(price).rating(rating)
                .base64CoverBookImage(image != null ? Base64.getEncoder().encodeToString(image) : null)
                .base64Pdf(pdf != null ? Base64.getEncoder().encodeToString(pdf) : null)
                .createdAt(createdAt)
                .categoryName(categoryName)
                .userDto(userService.convertEntityToDto(user))
                .build();
    }
}
