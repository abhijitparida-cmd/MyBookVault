package com.MybookVault.payload;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategoriesDto {

    private String categoryName;

    private Integer count;

    private String description;

    private String base64Image;
}
