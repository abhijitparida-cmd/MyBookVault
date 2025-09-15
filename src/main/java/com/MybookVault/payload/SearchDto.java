package com.MybookVault.payload;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SearchDto {

    private Long id;

    private String title;

    private String author;

    private String base64CoverBookImage;

    private String categoryName;
}