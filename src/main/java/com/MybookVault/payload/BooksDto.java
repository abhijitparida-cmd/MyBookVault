package com.MybookVault.payload;


import com.MybookVault.entity.User;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BooksDto {

    private Long bookId;

    private String title;

    private String author;

    private String publisher;

    private LocalDateTime published;

    private String description;

    private double price;

    private double rating;

    private String base64CoverBookImage;

    private String base64Pdf;

    private LocalDateTime createdAt;

    private String categoryName;

    private UserDto userDto;
}
