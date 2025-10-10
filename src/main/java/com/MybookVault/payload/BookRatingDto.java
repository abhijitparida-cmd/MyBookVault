package com.MybookVault.payload;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookRatingDto {

    private Long bookId;

    private String categoryName;

    private int rating;

    private String comments;

    private UserDto userDto;

    private LocalDateTime createdAt;
}
