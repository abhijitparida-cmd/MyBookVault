package com.MybookVault.repository;

import com.MybookVault.entity.Rating;
import com.MybookVault.entity.books.*;
import com.MybookVault.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RatingRepository extends JpaRepository<Rating, Long> {

  // Find all ratings given by a user
  List<Rating> findByUser(User user);

  // Find all ratings for a specific book in a category
  List<Rating> findByBiographyBook(Biography book);
  List<Rating> findByComicsBook(Comics book);
  List<Rating> findByFantasyBook(Fantasy book);
  List<Rating> findByFictionBook(Fiction book);
  List<Rating> findByHistoryBook(History book);
  List<Rating> findByMysteryBook(Mystery book);
  List<Rating> findByNovelsBook(Novels book);
  List<Rating> findByPoetryBook(Poetry book);
  List<Rating> findByRomanceBook(Romance book);
  List<Rating> findByScienceFictionBook(ScienceFiction book);
  List<Rating> findBySelfHelpBook(SelfHelp book);
  List<Rating> findByStoriesBook(Stories book);

  // Optional: find rating by user and book to prevent duplicate rating
  Rating findByUserAndBiographyBook(User user, Biography book);
  Rating findByUserAndComicsBook(User user, Comics book);
  Rating findByUserAndFantasyBook(User user, Fantasy book);
  Rating findByUserAndFictionBook(User user, Fiction book);
  Rating findByUserAndHistoryBook(User user, History book);
  Rating findByUserAndMysteryBook(User user, Mystery book);
  Rating findByUserAndNovelsBook(User user, Novels book);
  Rating findByUserAndPoetryBook(User user, Poetry book);
  Rating findByUserAndRomanceBook(User user, Romance book);
  Rating findByUserAndScienceFictionBook(User user, ScienceFiction book);
  Rating findByUserAndSelfHelpBook(User user, SelfHelp book);
  Rating findByUserAndStoriesBook(User user, Stories book);
}
