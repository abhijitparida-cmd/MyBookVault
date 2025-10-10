package com.MybookVault.entity;

import com.MybookVault.entity.books.*;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "ratings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Rating {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "rating",nullable = false)
    private int rating;

    @Column(name = "category_name",nullable = false)
    private String categoryName;

    @Column(name = "comments", length = 500)
    private String comments;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @ManyToOne
    @JoinColumn(name = "biography_book_id")
    private Biography biographyBook;

    @ManyToOne
    @JoinColumn(name = "comics_book_id")
    private Comics comicsBook;

    @ManyToOne
    @JoinColumn(name = "fantasy_book_id")
    private Fantasy fantasyBook;

    @ManyToOne
    @JoinColumn(name = "fiction_book_id")
    private Fiction fictionBook;

    @ManyToOne
    @JoinColumn(name = "history_book_id")
    private History historyBook;

    @ManyToOne
    @JoinColumn(name = "mystery_book_id")
    private Mystery mysteryBook;

    @ManyToOne
    @JoinColumn(name = "novels_book_id")
    private Novels novelsBook;

    @ManyToOne
    @JoinColumn(name = "poetry_book_id")
    private Poetry poetryBook;

    @ManyToOne
    @JoinColumn(name = "romance_book_id")
    private Romance romanceBook;

    @ManyToOne
    @JoinColumn(name = "science_fiction_book_id")
    private ScienceFiction scienceFictionBook;

    @ManyToOne
    @JoinColumn(name = "self_help_book_id")
    private SelfHelp selfHelpBook;

    @ManyToOne
    @JoinColumn(name = "stories_book_id")
    private Stories storiesBook;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
}
