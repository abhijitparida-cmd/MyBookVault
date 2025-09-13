package com.MybookVault.entity;

import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "stats")
public class Stats {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Long id;

    @Column(name = "books_available", nullable = false)
    private Long booksAvailable;

    @Column(name = "active_readers", nullable = false)
    private Long activeReaders;

    @Column(name = "average_rating", nullable = false)
    private Double averageRating;
}
