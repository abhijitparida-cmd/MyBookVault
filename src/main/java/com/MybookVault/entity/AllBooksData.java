package com.MybookVault.entity;

import com.MybookVault.entity.books.*;
import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "all_books_data")
public class AllBooksData {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Long id;

    @Column (name = "category_name")
    private String categoryName;

    @Column (name = "count")
    private Integer count;

    @Column(name = "isDeleted")
    private Boolean isDeleted;
}
