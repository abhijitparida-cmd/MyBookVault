package com.MybookVault.service;

import com.MybookVault.entity.Rating;
import com.MybookVault.entity.User;
import com.MybookVault.entity.books.*;
import com.MybookVault.repository.ProfilePicRepository;
import com.MybookVault.repository.RatingRepository;
import com.MybookVault.repository.booksRepository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;


@Service
public class BookRatingService {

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

    private final RatingRepository ratingRepository;
    private final ProfilePicRepository profilePicRepository;

    public BookRatingService(BiographyRepository biographyRepository,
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
                             StoriesRepository storiesRepository, RatingRepository ratingRepository,
                             ProfilePicRepository profilePicRepository) {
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
        this.ratingRepository = ratingRepository;
        this.profilePicRepository = profilePicRepository;
    }

    // ============================ UPDATE BOOK RATING  ==============================

    @Transactional
    public double updateBookRating(Long bookId, String categoryName, int ratingValue, User user) {
        if (bookId == null || categoryName == null)
            throw new IllegalArgumentException("Book ID and categoryName cannot be null");

        String normalized = categoryName.trim().toLowerCase().replace("_", " ");
        double averageRating;

        switch (normalized) {
            case "biography" -> {
                Biography book = biographyRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating existing = ratingRepository.findByUserAndBiographyBook(user, book);
                if (existing != null) {
                    existing.setRating(ratingValue);
                    ratingRepository.save(existing);
                } else {
                    Rating newRating = Rating.builder()
                            .rating(ratingValue)
                            .categoryName("biography")
                            .biographyBook(book)
                            .user(user)
                            .build();
                    ratingRepository.save(newRating);
                    book.getRatings().add(newRating);
                }
                averageRating = ratingRepository.findByBiographyBook(book)
                        .stream()
                        .mapToDouble(Rating::getRating)
                        .average().orElse(0.0);
                book.setRating(averageRating);
                biographyRepository.save(book);
            }
            case "comics" -> {
                Comics book = comicsRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating existing = ratingRepository.findByUserAndComicsBook(user, book);
                if (existing != null) existing.setRating(ratingValue);
                else {
                    Rating newRating = Rating.builder()
                            .rating(ratingValue)
                            .categoryName("comics")
                            .comicsBook(book)
                            .user(user)
                            .build();
                    ratingRepository.save(newRating);
                    book.getRatings().add(newRating);
                }
                averageRating = ratingRepository.findByComicsBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                comicsRepository.save(book);
            }
            case "fantasy" -> {
                Fantasy book = fantasyRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating existing = ratingRepository.findByUserAndFantasyBook(user, book);
                if (existing != null) existing.setRating(ratingValue);
                else {
                    Rating newRating = Rating.builder()
                            .rating(ratingValue)
                            .categoryName("fantasy")
                            .fantasyBook(book)
                            .user(user)
                            .build();
                    ratingRepository.save(newRating);
                    book.getRatings().add(newRating);
                }
                averageRating = ratingRepository.findByFantasyBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                fantasyRepository.save(book);
            }
            case "fiction" -> {
                Fiction book = fictionRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating existing = ratingRepository.findByUserAndFictionBook(user, book);
                if (existing != null) existing.setRating(ratingValue);
                else {
                    Rating newRating = Rating.builder()
                            .rating(ratingValue)
                            .categoryName("fiction")
                            .fictionBook(book)
                            .user(user)
                            .build();
                    ratingRepository.save(newRating);
                    book.getRatings().add(newRating);
                }
                averageRating = ratingRepository.findByFictionBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                fictionRepository.save(book);
            }
            case "history" -> {
                History book = historyRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating existing = ratingRepository.findByUserAndHistoryBook(user, book);
                if (existing != null) existing.setRating(ratingValue);
                else {
                    Rating newRating = Rating.builder()
                            .rating(ratingValue)
                            .categoryName("history")
                            .historyBook(book)
                            .user(user)
                            .build();
                    ratingRepository.save(newRating);
                    book.getRatings().add(newRating);
                }
                averageRating = ratingRepository.findByHistoryBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                historyRepository.save(book);
            }
            case "mystery" -> {
                Mystery book = mysteryRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating existing = ratingRepository.findByUserAndMysteryBook(user, book);
                if (existing != null) existing.setRating(ratingValue);
                else {
                    Rating newRating = Rating.builder()
                            .rating(ratingValue)
                            .categoryName("mystery")
                            .mysteryBook(book)
                            .user(user)
                            .build();
                    ratingRepository.save(newRating);
                    book.getRatings().add(newRating);
                }
                averageRating = ratingRepository.findByMysteryBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                mysteryRepository.save(book);
            }
            case "novels" -> {
                Novels book = novelsRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating existing = ratingRepository.findByUserAndNovelsBook(user, book);
                if (existing != null) existing.setRating(ratingValue);
                else {
                    Rating newRating = Rating.builder()
                            .rating(ratingValue)
                            .categoryName("novels")
                            .novelsBook(book)
                            .user(user)
                            .build();
                    ratingRepository.save(newRating);
                    book.getRatings().add(newRating);
                }
                averageRating = ratingRepository.findByNovelsBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                novelsRepository.save(book);
            }
            case "poetry" -> {
                Poetry book = poetryRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating existing = ratingRepository.findByUserAndPoetryBook(user, book);
                if (existing != null) existing.setRating(ratingValue);
                else {
                    Rating newRating = Rating.builder()
                            .rating(ratingValue)
                            .categoryName("poetry")
                            .poetryBook(book)
                            .user(user)
                            .build();
                    ratingRepository.save(newRating);
                    book.getRatings().add(newRating);
                }
                averageRating = ratingRepository.findByPoetryBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                poetryRepository.save(book);
            }
            case "romance" -> {
                Romance book = romanceRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating existing = ratingRepository.findByUserAndRomanceBook(user, book);
                if (existing != null) existing.setRating(ratingValue);
                else {
                    Rating newRating = Rating.builder()
                            .rating(ratingValue)
                            .categoryName("romance")
                            .romanceBook(book)
                            .user(user)
                            .build();
                    ratingRepository.save(newRating);
                    book.getRatings().add(newRating);
                }
                averageRating = ratingRepository.findByRomanceBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                romanceRepository.save(book);
            }
            case "science fiction", "sciencefiction" -> {
                ScienceFiction book = scienceFictionRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating existing = ratingRepository.findByUserAndScienceFictionBook(user, book);
                if (existing != null) existing.setRating(ratingValue);
                else {
                    Rating newRating = Rating.builder()
                            .rating(ratingValue)
                            .categoryName("science fiction")
                            .scienceFictionBook(book)
                            .user(user)
                            .build();
                    ratingRepository.save(newRating);
                    book.getRatings().add(newRating);
                }
                averageRating = ratingRepository.findByScienceFictionBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                scienceFictionRepository.save(book);
            }
            case "self help", "selfhelp" -> {
                SelfHelp book = selfHelpRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating existing = ratingRepository.findByUserAndSelfHelpBook(user, book);
                if (existing != null) existing.setRating(ratingValue);
                else {
                    Rating newRating = Rating.builder()
                            .rating(ratingValue)
                            .categoryName("self help")
                            .selfHelpBook(book)
                            .user(user)
                            .build();
                    ratingRepository.save(newRating);
                    book.getRatings().add(newRating);
                }
                averageRating = ratingRepository.findBySelfHelpBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                selfHelpRepository.save(book);
            }
            case "stories" -> {
                Stories book = storiesRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating existing = ratingRepository.findByUserAndStoriesBook(user, book);
                if (existing != null) existing.setRating(ratingValue);
                else {
                    Rating newRating = Rating.builder()
                            .rating(ratingValue)
                            .categoryName("stories")
                            .storiesBook(book)
                            .user(user)
                            .build();
                    ratingRepository.save(newRating);
                    book.getRatings().add(newRating);
                }
                averageRating = ratingRepository.findByStoriesBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                storiesRepository.save(book);
            }
            default -> throw new IllegalArgumentException("Unknown category: " + categoryName);
        }

        return averageRating;
    }

    // ============================== GET BOOK RATING  ===============================

    @Transactional(readOnly = true)
    public Integer getUserRating(Long bookId, String categoryName, User user) {
        if (bookId == null || categoryName == null || user == null) {
            throw new IllegalArgumentException("Book ID, categoryName, and user cannot be null");
        }

        String normalized = categoryName.trim().toLowerCase().replace("_", " ");
        Rating rating;

        switch (normalized) {
            case "biography" -> {
                rating = ratingRepository.findByUserAndBiographyBook(user,
                        biographyRepository.findById(bookId)
                                .orElseThrow(() -> new RuntimeException("Book not found")));
            }
            case "comics" -> {
                rating = ratingRepository.findByUserAndComicsBook(user,
                        comicsRepository.findById(bookId)
                                .orElseThrow(() -> new RuntimeException("Book not found")));
            }
            case "fantasy" -> {
                rating = ratingRepository.findByUserAndFantasyBook(user,
                        fantasyRepository.findById(bookId)
                                .orElseThrow(() -> new RuntimeException("Book not found")));
            }
            case "fiction" -> {
                rating = ratingRepository.findByUserAndFictionBook(user,
                        fictionRepository.findById(bookId)
                                .orElseThrow(() -> new RuntimeException("Book not found")));
            }
            case "history" -> {
                rating = ratingRepository.findByUserAndHistoryBook(user,
                        historyRepository.findById(bookId)
                                .orElseThrow(() -> new RuntimeException("Book not found")));
            }
            case "mystery" -> {
                rating = ratingRepository.findByUserAndMysteryBook(user,
                        mysteryRepository.findById(bookId)
                                .orElseThrow(() -> new RuntimeException("Book not found")));
            }
            case "novels" -> {
                rating = ratingRepository.findByUserAndNovelsBook(user,
                        novelsRepository.findById(bookId)
                                .orElseThrow(() -> new RuntimeException("Book not found")));
            }
            case "poetry" -> {
                rating = ratingRepository.findByUserAndPoetryBook(user,
                        poetryRepository.findById(bookId)
                                .orElseThrow(() -> new RuntimeException("Book not found")));
            }
            case "romance" -> {
                rating = ratingRepository.findByUserAndRomanceBook(user,
                        romanceRepository.findById(bookId)
                                .orElseThrow(() -> new RuntimeException("Book not found")));
            }
            case "science fiction", "sciencefiction" -> {
                rating = ratingRepository.findByUserAndScienceFictionBook(user,
                        scienceFictionRepository.findById(bookId)
                                .orElseThrow(() -> new RuntimeException("Book not found")));
            }
            case "self help", "selfhelp" -> {
                rating = ratingRepository.findByUserAndSelfHelpBook(user,
                        selfHelpRepository.findById(bookId)
                                .orElseThrow(() -> new RuntimeException("Book not found")));
            }
            case "stories" -> {
                rating = ratingRepository.findByUserAndStoriesBook(user,
                        storiesRepository.findById(bookId)
                                .orElseThrow(() -> new RuntimeException("Book not found")));
            }
            default -> throw new IllegalArgumentException("Unknown category: " + categoryName);
        }

        return rating != null ? rating.getRating() : null;
    }

    // ============================= ADD BOOK COMMENTS ===============================

    @Transactional
    public void addComment(Long bookId, String categoryName, String commentText, int ratingValue, User user) {
        if (bookId == null || categoryName == null || user == null)
            throw new IllegalArgumentException("Book ID, categoryName, and user cannot be null");

        String normalized = categoryName.trim().toLowerCase().replace("_", " ");
        double averageRating;

        LocalDateTime createdAt = LocalDateTime.now();

        switch (normalized) {
            case "biography" -> {
                Biography book = biographyRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating rating = ratingRepository.findByUserAndBiographyBook(user, book);
                if (rating == null) {
                    rating = Rating.builder()
                            .user(user)
                            .biographyBook(book)
                            .categoryName("biography")
                            .build();
                }
                rating.setRating(ratingValue);
                rating.setComments(commentText);
                rating.setCreatedAt(createdAt);
                ratingRepository.save(rating);
                averageRating = ratingRepository.findByBiographyBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                biographyRepository.save(book);
            }

            case "comics" -> {
                Comics book = comicsRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating rating = ratingRepository.findByUserAndComicsBook(user, book);
                if (rating == null) {
                    rating = Rating.builder()
                            .user(user)
                            .comicsBook(book)
                            .categoryName("comics")
                            .build();
                }
                rating.setRating(ratingValue);
                rating.setComments(commentText);
                rating.setCreatedAt(createdAt);
                ratingRepository.save(rating);
                averageRating = ratingRepository.findByComicsBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                comicsRepository.save(book);
            }

            case "fantasy" -> {
                Fantasy book = fantasyRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating rating = ratingRepository.findByUserAndFantasyBook(user, book);
                if (rating == null) {
                    rating = Rating.builder()
                            .user(user)
                            .fantasyBook(book)
                            .categoryName("fantasy")
                            .build();
                }
                rating.setRating(ratingValue);
                rating.setComments(commentText);
                rating.setCreatedAt(createdAt);
                ratingRepository.save(rating);
                averageRating = ratingRepository.findByFantasyBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                fantasyRepository.save(book);
            }

            case "fiction" -> {
                Fiction book = fictionRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating rating = ratingRepository.findByUserAndFictionBook(user, book);
                if (rating == null) {
                    rating = Rating.builder()
                            .user(user)
                            .fictionBook(book)
                            .categoryName("fiction")
                            .build();
                }
                rating.setRating(ratingValue);
                rating.setComments(commentText);
                rating.setCreatedAt(createdAt);
                ratingRepository.save(rating);
                averageRating = ratingRepository.findByFictionBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                fictionRepository.save(book);
            }

            case "history" -> {
                History book = historyRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating rating = ratingRepository.findByUserAndHistoryBook(user, book);
                if (rating == null) {
                    rating = Rating.builder()
                            .user(user)
                            .historyBook(book)
                            .categoryName("history")
                            .build();
                }
                rating.setRating(ratingValue);
                rating.setComments(commentText);
                rating.setCreatedAt(createdAt);
                ratingRepository.save(rating);
                averageRating = ratingRepository.findByHistoryBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                historyRepository.save(book);
            }

            case "mystery" -> {
                Mystery book = mysteryRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating rating = ratingRepository.findByUserAndMysteryBook(user, book);
                if (rating == null) {
                    rating = Rating.builder()
                            .user(user)
                            .mysteryBook(book)
                            .categoryName("mystery")
                            .build();
                }
                rating.setRating(ratingValue);
                rating.setComments(commentText);
                rating.setCreatedAt(createdAt);
                ratingRepository.save(rating);
                averageRating = ratingRepository.findByMysteryBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                mysteryRepository.save(book);
            }

            case "novels" -> {
                Novels book = novelsRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating rating = ratingRepository.findByUserAndNovelsBook(user, book);
                if (rating == null) {
                    rating = Rating.builder()
                            .user(user)
                            .novelsBook(book)
                            .categoryName("novels")
                            .build();
                }
                rating.setRating(ratingValue);
                rating.setComments(commentText);
                rating.setCreatedAt(createdAt);
                ratingRepository.save(rating);
                averageRating = ratingRepository.findByNovelsBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                novelsRepository.save(book);
            }

            case "poetry" -> {
                Poetry book = poetryRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating rating = ratingRepository.findByUserAndPoetryBook(user, book);
                if (rating == null) {
                    rating = Rating.builder()
                            .user(user)
                            .poetryBook(book)
                            .categoryName("poetry")
                            .build();
                }
                rating.setRating(ratingValue);
                rating.setComments(commentText);
                rating.setCreatedAt(createdAt);
                ratingRepository.save(rating);
                averageRating = ratingRepository.findByPoetryBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                poetryRepository.save(book);
            }

            case "romance" -> {
                Romance book = romanceRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating rating = ratingRepository.findByUserAndRomanceBook(user, book);
                if (rating == null) {
                    rating = Rating.builder()
                            .user(user)
                            .romanceBook(book)
                            .categoryName("romance")
                            .build();
                }
                rating.setRating(ratingValue);
                rating.setComments(commentText);
                rating.setCreatedAt(createdAt);
                ratingRepository.save(rating);
                averageRating = ratingRepository.findByRomanceBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                romanceRepository.save(book);
            }

            case "science fiction", "sciencefiction" -> {
                ScienceFiction book = scienceFictionRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating rating = ratingRepository.findByUserAndScienceFictionBook(user, book);
                if (rating == null) {
                    rating = Rating.builder()
                            .user(user)
                            .scienceFictionBook(book)
                            .categoryName("science fiction")
                            .build();
                }
                rating.setRating(ratingValue);
                rating.setComments(commentText);
                rating.setCreatedAt(createdAt);
                ratingRepository.save(rating);
                averageRating = ratingRepository.findByScienceFictionBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                scienceFictionRepository.save(book);
            }

            case "self help", "selfhelp" -> {
                SelfHelp book = selfHelpRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating rating = ratingRepository.findByUserAndSelfHelpBook(user, book);
                if (rating == null) {
                    rating = Rating.builder()
                            .user(user)
                            .selfHelpBook(book)
                            .categoryName("self help")
                            .build();
                }
                rating.setRating(ratingValue);
                rating.setComments(commentText);
                rating.setCreatedAt(createdAt);
                ratingRepository.save(rating);
                averageRating = ratingRepository.findBySelfHelpBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                selfHelpRepository.save(book);
            }

            case "stories" -> {
                Stories book = storiesRepository.findById(bookId)
                        .orElseThrow(() -> new RuntimeException("Book not found"));
                Rating rating = ratingRepository.findByUserAndStoriesBook(user, book);
                if (rating == null) {
                    rating = Rating.builder()
                            .user(user)
                            .storiesBook(book)
                            .categoryName("stories")
                            .build();
                }
                rating.setRating(ratingValue);
                rating.setComments(commentText);
                rating.setCreatedAt(createdAt);
                ratingRepository.save(rating);
                averageRating = ratingRepository.findByStoriesBook(book)
                        .stream().mapToDouble(Rating::getRating).average().orElse(0.0);
                book.setRating(averageRating);
                storiesRepository.save(book);
            }

            default -> throw new IllegalArgumentException("Unknown category: " + categoryName);
        }
    }

    // ============================= GET BOOK COMMENTS ===============================

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getComments(Long bookId, String categoryName) {
        if (bookId == null || categoryName == null) {
            throw new IllegalArgumentException("Book ID and category name cannot be null");
        }

        String normalized = categoryName.trim().toLowerCase().replace("_", " ");
        List<Rating> ratings;

        switch (normalized) {
            case "biography" -> ratings = ratingRepository.findByBiographyBook(
                    biographyRepository.findById(bookId)
                            .orElseThrow(() -> new RuntimeException("Book not found")));
            case "comics" -> ratings = ratingRepository.findByComicsBook(
                    comicsRepository.findById(bookId)
                            .orElseThrow(() -> new RuntimeException("Book not found")));
            case "fantasy" -> ratings = ratingRepository.findByFantasyBook(
                    fantasyRepository.findById(bookId)
                            .orElseThrow(() -> new RuntimeException("Book not found")));
            case "fiction" -> ratings = ratingRepository.findByFictionBook(
                    fictionRepository.findById(bookId)
                            .orElseThrow(() -> new RuntimeException("Book not found")));
            case "history" -> ratings = ratingRepository.findByHistoryBook(
                    historyRepository.findById(bookId)
                            .orElseThrow(() -> new RuntimeException("Book not found")));
            case "mystery" -> ratings = ratingRepository.findByMysteryBook(
                    mysteryRepository.findById(bookId)
                            .orElseThrow(() -> new RuntimeException("Book not found")));
            case "novels" -> ratings = ratingRepository.findByNovelsBook(
                    novelsRepository.findById(bookId)
                            .orElseThrow(() -> new RuntimeException("Book not found")));
            case "poetry" -> ratings = ratingRepository.findByPoetryBook(
                    poetryRepository.findById(bookId)
                            .orElseThrow(() -> new RuntimeException("Book not found")));
            case "romance" -> ratings = ratingRepository.findByRomanceBook(
                    romanceRepository.findById(bookId)
                            .orElseThrow(() -> new RuntimeException("Book not found")));
            case "science fiction", "sciencefiction" -> ratings = ratingRepository.findByScienceFictionBook(
                    scienceFictionRepository.findById(bookId)
                            .orElseThrow(() -> new RuntimeException("Book not found")));
            case "self help", "selfhelp" -> ratings = ratingRepository.findBySelfHelpBook(
                    selfHelpRepository.findById(bookId)
                            .orElseThrow(() -> new RuntimeException("Book not found")));
            case "stories" -> ratings = ratingRepository.findByStoriesBook(
                    storiesRepository.findById(bookId)
                            .orElseThrow(() -> new RuntimeException("Book not found")));
            default -> throw new IllegalArgumentException("Unknown category: " + categoryName);
        }

        return ratings.stream()
                .filter(r -> r.getComments() != null && !r.getComments().isBlank())
                .map(r -> {
                    // Fetch user profile pic
                    var pic = profilePicRepository.findByUser(r.getUser()).orElse(null);
                    String avatarBase64 = null;
                    String avatarType = "image/png";

                    if (pic != null && pic.getImage() != null) {
                        avatarBase64 = java.util.Base64.getEncoder().encodeToString(pic.getImage());
                        avatarType = pic.getContentType() != null ? pic.getContentType() : "image/png";
                    }

                    return Map.<String, Object>of(
                            "userDto", Map.of(
                                    "username", r.getUser().getUsername(),
                                    "firstName", r.getUser().getFirstName(),
                                    "lastName", r.getUser().getLastName(),
                                    "profileImage", avatarBase64,
                                    "contentType", avatarType
                            ),
                            "comment", r.getComments(),
                            "rating", r.getRating(),
                            "createdAt", r.getCreatedAt() != null ? r.getCreatedAt().toString() : null
                    );
                })
                .toList();
    }
}
